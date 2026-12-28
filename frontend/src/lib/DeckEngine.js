import { playTransitionSfx } from './mixSfx.js';

const FADE_MS = 4000; // automatic mix
const SKIP_FADE_MS = 1600; // smooth mix after pressing Skip
const FADE_TICK_MS = 50; // 20Hz silky volume stepping during crossfade
const REFILL_AT = 5; // ask for more songs when this few are left
const START_TIMEOUT_MS = 6000;

const smoothstep = (t) => t * t * (3 - 2 * t);
const easeOutCubic = (t) => 1 - (1 - t) ** 3;
const easeInCubic = (t) => t * t * t;

/** Compute [outgoingGain, incomingGain] in 0..1 for a chosen DJ mix curve. */
export function mixCurve(t, style = 'automix') {
  const x = Math.max(0, Math.min(1, t));
  if (style === 'smooth') {
    // Classic equal-power constant-energy crossfade
    return [Math.cos((x * Math.PI) / 2), Math.sin((x * Math.PI) / 2)];
  }
  if (style === 'drop') {
    // Quick cut: incoming track punches in fast, outgoing ducks after midpoint
    const out = x < 0.45 ? 1 - easeInCubic(x / 0.45) * 0.25 : 0.75 * (1 - smoothstep((x - 0.45) / 0.55));
    const inc = easeOutCubic(Math.min(1, x / 0.72));
    return [out, inc];
  }
  // Balanced S-curve blend with rich overlap and steady loudness
  const out = 1 - Math.pow(smoothstep(x), 1.35);
  const inc = Math.pow(smoothstep(Math.min(1, x * 1.12)), 0.82);
  return [out, inc];
}

let apiPromise;
function loadYouTube() {
  apiPromise ??= new Promise((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT);
    window.onYouTubeIframeAPIReady = () => resolve(window.YT);
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => {
      apiPromise = undefined;
      reject(new Error("Can't load the YouTube player. Check your internet."));
    };
    document.head.append(script);
  });
  return apiPromise;
}

/**
 * Two YouTube players that take turns. One is live, the other has the next
 * song cued. Near the end of the live song's section, they crossfade.
 */
export class DeckEngine {
  constructor({ songs, fetchMore }) {
    this.fetchMore = fetchMore;
    this.players = [];
    this.listeners = new Set();
    this.fade = null;
    this.waitingSince = null;
    this.state = {
      status: 'loading', // loading | playing | paused | blocked | ended | error
      live: 0,
      decks: [songs[0] ?? null, songs[1] ?? null],
      queue: songs.slice(1), // queue[0] is the next song
      played: songs[0] ? [songs[0]._id] : [],
      time: 0,
      duration: 0,
      full: false,
      mixing: false,
      fadeProgress: 0,
      prevSong: null,
      volume: 100,
      muted: false,
      fadeMs: FADE_MS,
      mixStyle: 'automix', // automix | smooth | drop
      sfxEnabled: true,
      error: null,
    };
  }

  subscribe = (fn) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  getState = () => this.state;
  set(patch) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((fn) => fn());
  }

  async mount(hosts) {
    // React may unmount and remount while YouTube loads: only the newest mount counts.
    const mount = (this.mountId = (this.mountId ?? 0) + 1);
    const stale = () => this.destroyed || mount !== this.mountId;
    this.destroyed = false;
    let YT;
    try {
      YT = await loadYouTube();
    } catch (e) {
      if (!stale()) this.set({ status: 'error', error: e.message });
      return;
    }
    if (stale()) return;
    const ready = hosts.map((host, deck) => {
      const el = document.createElement('div');
      host.replaceChildren(el);
      return new Promise((resolve) => {
        this.players[deck] = new YT.Player(el, {
          width: '100%',
          height: '100%',
          playerVars: {
            playsinline: 1,
            rel: 0,
            controls: 0,
            cc_load_policy: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            origin: location.origin,
          },
          events: {
            onReady: resolve,
            onStateChange: (e) => this.onPlayerState(deck, e.data),
            onError: () => this.onPlayerError(deck),
          },
        });
      });
    });
    await Promise.all(ready);
    if (stale()) return;
    this.ready = true;
    const { decks, live } = this.state;
    if (!decks[live]) return this.set({ status: 'ended' });
    this.start(live, this.effectiveVolume());
    this.cueNext();
    this.timer = setInterval(() => this.tick(), 200);
  }

  destroy() {
    this.destroyed = true;
    this.ready = false;
    clearInterval(this.timer);
    clearInterval(this.fadeTimer);
    this.players.forEach((p) => p.destroy?.());
    this.players = [];
  }

  /** Load a deck's song at its start point and play it. */
  start(deck, volume) {
    const song = this.state.decks[deck];
    this.players[deck].setVolume(volume);
    this.players[deck].loadVideoById({ videoId: song.videoId, startSeconds: song.cueIn });
    this.waitingSince = Date.now();
  }

  /** Put queue[0] on the idle deck. */
  cueNext() {
    if (!this.ready || this.fade) return;
    const idle = 1 - this.state.live;
    const next = this.state.queue[0] ?? null;
    this.set({ decks: this.state.decks.with(idle, next) });
    if (next) this.players[idle].cueVideoById({ videoId: next.videoId, startSeconds: next.cueIn });
    this.refill();
  }

  async refill() {
    if (this.refilling || this.noMore || this.state.queue.length >= REFILL_AT) return;
    this.refilling = true;
    try {
      const { played, queue, decks, live } = this.state;
      const used = [...played, ...queue.map((s) => s._id)];
      let more = await this.fetchMore(used);
      if (!more.length) {
        // Library exhausted: allow repeats, but not of anything recent.
        const recent = [...played.slice(-8), ...queue.map((s) => s._id), decks[live]?._id];
        more = await this.fetchMore(recent.filter(Boolean));
      }
      if (this.destroyed) return;
      if (!more.length) this.noMore = true;
      const wasEmpty = !this.state.queue.length;
      this.set({ queue: [...this.state.queue, ...more] });
      if (more.length && this.state.status === 'ended') this.mix(0);
      else if (more.length && wasEmpty) this.cueNext();
    } catch {
      // Offline or server down: retried on the next song.
    } finally {
      this.refilling = false;
    }
  }

  tick() {
    const { live, status, full, decks } = this.state;
    const player = this.players[live];
    if (status === 'loading' && this.waitingSince && Date.now() - this.waitingSince > START_TIMEOUT_MS) {
      this.waitingSince = null;
      this.set({ status: 'blocked' }); // the browser wants a tap first
    }
    if (status !== 'playing') return;
    const time = player.getCurrentTime?.() ?? 0;
    const duration = player.getDuration?.() ?? 0;
    this.set({ time, duration });
    if (this.fade || !duration) return;
    const end = full ? duration : Math.min(decks[live].cueOut, duration);
    if (time >= end - this.state.fadeMs / 1000) this.mix(this.state.fadeMs);
  }

  /** Crossfade to the next song. */
  mix(ms) {
    if (!this.ready || this.fade) return;
    const from = this.state.live;
    const prevSong = this.state.decks[from] ?? null;
    const [next, ...rest] = this.state.queue;
    if (!next) {
      if (ms !== this.state.fadeMs) this.refill();
      return;
    }
    const to = 1 - from;
    this.fade = { from, start: Date.now(), ms, sfxPlayed: false };
    this.set({
      live: to,
      decks: this.state.decks.with(to, next),
      queue: rest,
      played: [...this.state.played, next._id].slice(-500),
      status: 'loading',
      full: false,
      mixing: true,
      fadeProgress: 0,
      prevSong,
      time: next.cueIn,
      duration: 0,
    });
    this.start(to, ms ? 0 : this.effectiveVolume());
    clearInterval(this.fadeTimer);
    if (ms > 0) this.fadeTimer = setInterval(() => this.stepFade(), FADE_TICK_MS);
  }

  stepFade() {
    if (!this.fade) return;
    const { from, ms } = this.fade;
    if (this.state.status === 'paused' || this.state.status === 'blocked') return;
    // Hold the old song at full volume until the new one is really playing.
    if (this.state.status === 'loading') {
      this.fade.start = Date.now();
      return;
    }
    if (!this.fade.sfxPlayed && ms >= 1000) {
      this.fade.sfxPlayed = true;
      const vol = this.effectiveVolume();
      if (this.state.sfxEnabled) playTransitionSfx(ms, vol);
    }
    const t = ms ? Math.min(1, (Date.now() - this.fade.start) / ms) : 1;
    const master = this.effectiveVolume();
    const [outGain, inGain] = mixCurve(t, this.state.mixStyle);
    this.players[from].setVolume(Math.round(master * outGain));
    this.players[1 - from].setVolume(Math.round(master * inGain));
    this.set({ fadeProgress: t });
    if (t === 1) this.endFade();
  }

  endFade() {
    clearInterval(this.fadeTimer);
    if (!this.fade) return;
    this.players[this.fade.from].stopVideo();
    this.players[1 - this.fade.from].setVolume(this.effectiveVolume());
    this.fade = null;
    this.set({ mixing: false, fadeProgress: 0, prevSong: null });
    this.cueNext();
  }

  onPlayerState(deck, code) {
    if (this.destroyed || deck !== this.state.live) return;
    const { PLAYING, PAUSED, ENDED } = window.YT.PlayerState;
    if (code === PLAYING) {
      this.waitingSince = null;
      this.players[deck].unloadModule?.('captions');
      this.players[deck].unloadModule?.('cc');
      this.set({ status: 'playing' });
    } else if (code === PAUSED && this.state.status === 'playing') {
      if (this.fade) this.players[this.fade.from].pauseVideo();
      this.set({ status: 'paused' });
    } else if (code === ENDED && !this.fade) {
      if (this.state.queue.length) this.mix(0);
      else {
        this.set({ status: 'ended' });
        this.refill();
      }
    }
  }

  onPlayerError(deck) {
    if (this.destroyed) return;
    if (deck === this.state.live) {
      if (this.fade) this.endFade();
      if (this.state.queue.length) this.mix(0);
      else {
        this.set({ status: 'ended' });
        this.refill();
      }
    } else if (!this.fade) this.removeNext();
  }

  toggle = () => {
    if (!this.ready) return;
    const { live, status } = this.state;
    const both = this.fade ? [0, 1] : [live];
    if (status === 'playing') both.forEach((d) => this.players[d].pauseVideo());
    else if (status === 'paused' || status === 'blocked') both.forEach((d) => this.players[d].playVideo());
  };

  skip = () => this.mix(SKIP_FADE_MS);
  toggleFull = () => this.set({ full: !this.state.full });

  removeNext = () => {
    if (this.fade) return;
    this.set({ queue: this.state.queue.slice(1) });
    this.cueNext();
  };

  effectiveVolume = () => (this.state.muted ? 0 : this.state.volume);

  applyVolume() {
    if (!this.ready || this.fade) return;
    this.players[this.state.live]?.setVolume?.(this.effectiveVolume());
  }

  setVolume = (vol) => {
    const volume = Math.max(0, Math.min(100, Math.round(Number(vol) || 0)));
    this.set({ volume, muted: volume === 0 });
    this.applyVolume();
  };

  toggleMute = () => {
    this.set({ muted: !this.state.muted });
    this.applyVolume();
  };

  setFadeMs = (ms) => {
    const fadeMs = Math.max(1000, Math.min(10000, Number(ms) || FADE_MS));
    this.set({ fadeMs });
  };

  setMixStyle = (mixStyle) => {
    if (['automix', 'smooth', 'drop'].includes(mixStyle)) this.set({ mixStyle });
  };

  toggleSfx = () => this.set({ sfxEnabled: !this.state.sfxEnabled });

  replay = () => {
    if (!this.ready || this.fade) return;
    const song = this.state.decks[this.state.live];
    if (!song) return;
    this.players[this.state.live].seekTo(song.cueIn || 0, true);
    this.players[this.state.live].playVideo?.();
    this.set({ time: song.cueIn || 0, status: 'playing' });
  };

  playNext = (song) => {
    this.set({ queue: [song, ...this.state.queue.filter((s) => s._id !== song._id)] });
    this.cueNext();
  };

  removeFromQueue = (index) => {
    if (this.fade && index === 0) return;
    const next = this.state.queue.filter((_, i) => i !== index);
    this.set({ queue: next });
    if (index === 0) this.cueNext();
  };

  moveInQueue = (from, to) => {
    const q = [...this.state.queue];
    if (to < 0 || to >= q.length || from === to) return;
    q.splice(to, 0, ...q.splice(from, 1));
    this.set({ queue: q });
    if (from === 0 || to === 0) this.cueNext();
  };

  playFromQueue = (index) => {
    if (this.fade || index < 0 || index >= this.state.queue.length) return;
    const picked = this.state.queue[index];
    this.playNext(picked);
    this.mix(SKIP_FADE_MS);
  };

  /** Move the live song's section so it starts at `time`. */
  moveStart = (time) => {
    const { live, decks, duration } = this.state;
    const song = decks[live];
    if (!this.ready || this.fade || !duration) return null;
    const cueIn = Math.round(Math.max(0, Math.min(time, duration - 15)));
    const cueOut = Math.min(cueIn + (song.cueOut - song.cueIn), Math.floor(duration));
    this.players[live].seekTo(cueIn, true);
    this.set({ decks: decks.with(live, { ...song, cueIn, cueOut }), time: cueIn });
    return cueIn;
  };
}
