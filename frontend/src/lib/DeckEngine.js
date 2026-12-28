const FADE_MS = 4000; // automatic mix
const SKIP_FADE_MS = 1200; // mix after pressing Skip
const REFILL_AT = 5; // ask for more songs when this few are left
const START_TIMEOUT_MS = 6000;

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
          playerVars: { playsinline: 1, rel: 0, disablekb: 1, origin: location.origin },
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
    this.start(live, 100);
    this.cueNext();
    this.timer = setInterval(() => this.tick(), 200);
  }

  destroy() {
    this.destroyed = true;
    this.ready = false;
    clearInterval(this.timer);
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
    if (this.fade) this.stepFade();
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
    if (time >= end - FADE_MS / 1000) this.mix(FADE_MS);
  }

  /** Crossfade to the next song. */
  mix(ms) {
    if (!this.ready || this.fade) return;
    const from = this.state.live;
    const [next, ...rest] = this.state.queue;
    if (!next) {
      // Nothing cued yet: let the live song run to its real end.
      if (ms !== FADE_MS) this.refill();
      return;
    }
    const to = 1 - from;
    this.fade = { from, start: Date.now(), ms };
    this.set({
      live: to,
      decks: this.state.decks.with(to, next),
      queue: rest,
      played: [...this.state.played, next._id].slice(-500),
      status: 'loading',
      full: false,
      mixing: true,
      time: next.cueIn,
      duration: 0,
    });
    this.start(to, ms ? 0 : 100);
  }

  stepFade() {
    const { from, ms } = this.fade;
    if (this.state.status === 'paused' || this.state.status === 'blocked') return;
    // Hold the old song at full volume until the new one is really playing.
    if (this.state.status === 'loading') {
      this.fade.start = Date.now();
      return;
    }
    const t = ms ? Math.min(1, (Date.now() - this.fade.start) / ms) : 1;
    this.players[from].setVolume(Math.round(100 * Math.cos((t * Math.PI) / 2)));
    this.players[1 - from].setVolume(Math.round(100 * Math.sin((t * Math.PI) / 2)));
    if (t === 1) this.endFade();
  }

  endFade() {
    this.players[this.fade.from].stopVideo();
    this.players[1 - this.fade.from].setVolume(100);
    this.fade = null;
    this.set({ mixing: false });
    this.cueNext();
  }

  onPlayerState(deck, code) {
    if (this.destroyed || deck !== this.state.live) return;
    const { PLAYING, PAUSED, ENDED } = window.YT.PlayerState;
    if (code === PLAYING) {
      this.waitingSince = null;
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
      if (this.fade) this.endFade(); // resets the volumes and cues the next song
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

  playNext = (song) => {
    this.set({ queue: [song, ...this.state.queue.filter((s) => s._id !== song._id)] });
    this.cueNext(); // during a fade, endFade() cues it instead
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
