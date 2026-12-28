import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { rememberCue, withMyCues } from '../lib/cues.js';
import { DeckEngine } from '../lib/DeckEngine.js';
import { clock, describe } from '../lib/options.js';
import { isLiked, pushRecentSet, toggleLiked } from '../lib/prefs.js';
import SongSearch from './SongSearch.jsx';
import Waveform from './Waveform.jsx';
import { Badge, BigButton, EnergyBars, EqIcon, Pill } from './ui.jsx';

const FADE_OPTIONS = [2000, 4000, 6000, 8000];
const MIX_STYLES = [
  { id: 'automix', label: 'Blend', hint: 'Balanced S-curve crossfade' },
  { id: 'smooth', label: 'Smooth', hint: 'Equal-power long crossfade' },
  { id: 'drop', label: 'Quick Cut', hint: 'Punchy transition into the hook' },
];

const SHORTCUTS = [
  ['Space', 'Play / Pause'],
  ['→', 'Skip to next song'],
  ['M', 'Mute / Unmute'],
  ['F', 'Toggle fullscreen'],
  ['L', 'Like / Unlike current song'],
  ['R', 'Replay from hook'],
];

function statusLine(s, song, next) {
  if (s.error) return s.error;
  if (s.status === 'loading') return s.mixing ? `Mixing into ${song.title}` : 'Loading deck';
  if (s.status === 'blocked') return 'Tap the video or Resume to start audio';
  if (s.status === 'paused') return `Paused at ${clock(s.time)} — press Resume to continue`;
  if (s.status === 'ended') return 'End of queue';
  if (s.mixing) return `Crossfading into ${song.title}`;
  if (s.full) return `Playing full track · ${song.title}`;
  const then = next ? ` · Next: ${next.title}` : '';
  return `Energy ${song.energy}/10 · Leaving ${song.title} at ${clock(song.cueOut)}${then}`;
}

export default function Player({ answers, songs, onExit }) {
  const { user } = useAuth();
  const [engine] = useState(
    () =>
      new DeckEngine({
        songs,
        fetchMore: async (exclude) => {
          if (!answers.languages?.length) return [];
          const d = await api('/sets/generate', { method: 'POST', body: { ...answers, exclude: exclude.slice(-1000) } });
          return withMyCues(d.songs);
        },
      })
  );
  const s = useSyncExternalStore(engine.subscribe, engine.getState);
  const hostA = useRef(null);
  const hostB = useRef(null);
  const stageRef = useRef(null);
  const [searching, setSearching] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [saved, setSaved] = useState('');
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);
  const [, setLikeTick] = useState(0);

  const flash = (msg) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2000);
  };

  useEffect(() => {
    pushRecentSet({ title: describe(answers), answers, songs });
  }, []);

  useEffect(() => {
    engine.mount([hostA.current, hostB.current]);
    return () => engine.destroy();
  }, [engine]);

  useEffect(() => {
    const onLikeChange = () => setLikeTick((n) => n + 1);
    window.addEventListener('party-dj-likes-changed', onLikeChange);
    return () => window.removeEventListener('party-dj-likes-changed', onLikeChange);
  }, []);

  const song = s.decks[s.live];
  const next = s.queue[0];
  const stopped = s.status === 'paused' || s.status === 'blocked';
  const line = statusLine(s, song, next);
  const liked = song ? isLiked(song._id) : false;

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else stageRef.current?.requestFullscreen?.();
  };

  const handleLike = () => {
    if (!song) return;
    const nowLiked = toggleLiked(song);
    flash(nowLiked ? `Liked ${song.title}` : 'Removed from liked');
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, button, a, dialog, select, [role=slider]')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        engine.toggle();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        engine.skip();
      } else if (e.key.toLowerCase() === 'm') {
        engine.toggleMute();
        flash(engine.getState().muted ? 'Muted' : 'Unmuted');
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      } else if (e.key.toLowerCase() === 'l') {
        handleLike();
      } else if (e.key.toLowerCase() === 'r') {
        engine.replay();
        flash('Replaying from hook');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [engine, song]);

  const onMove = (time) => {
    const cueIn = engine.moveStart(time);
    if (cueIn === null) return;
    rememberCue(song._id, cueIn);
    api(`/songs/${song._id}/cue`, { method: 'POST', body: { cueIn } }).catch(() => {});
  };

  const save = async () => {
    try {
      await api('/sets', { method: 'POST', body: { name: describe(answers), answers, songs: songs.map((x) => x._id) } });
      setSaved('Saved');
      flash('Set saved to My sets');
    } catch (e) {
      setSaved(e.message);
    }
  };

  return (
    <main className="relative mx-auto flex min-h-dvh max-w-[1600px] flex-col gap-3 px-4 py-3 md:h-dvh md:overflow-hidden md:px-6">
      {/* Console header */}
      <header className="panel-strong flex shrink-0 flex-wrap items-center gap-2 rounded-xl px-4 py-2">
        <span className="display mr-auto flex items-center gap-2.5 text-xl text-white md:text-2xl">
          <span className="flex size-7 items-center justify-center rounded-md bg-lime text-ink">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
              <path d="M5 15v-6m4.5 9V6m5 12V8.5m4.5 6.5v-5" />
            </svg>
          </span>
          <span>Party <span className="text-lime">DJ</span></span>
          <Badge tone={s.mixing ? 'amber' : 'lime'} className="ml-1 hidden sm:inline-flex">
            {s.mixing ? 'Mixing' : stopped ? 'Paused' : 'On Air'}
          </Badge>
        </span>

        <Pill onClick={onExit} className="max-w-full truncate px-3.5 py-1 text-xs md:text-sm">
          {describe(answers)} <span className="ml-1 text-lime">Change</span>
        </Pill>
        {user && (
          <Pill onClick={save} disabled={saved === 'Saved'} className="px-3.5 py-1 text-xs md:text-sm">
            {saved || 'Save set'}
          </Pill>
        )}
        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          aria-label="Keyboard shortcuts"
          title="Keyboard shortcuts"
          className="flex size-8 items-center justify-center rounded-full border border-line bg-panel text-sm font-bold text-white/75 hover:border-lime hover:text-lime"
        >
          ?
        </button>
        <Pill
          active={!stopped}
          onClick={engine.toggle}
          aria-label={stopped ? 'Resume (space)' : 'Pause (space)'}
          className="px-3.5 py-1 text-xs tabular-nums md:text-sm"
        >
          {stopped ? 'Resume' : 'Pause'} · {clock(s.time)} / {clock(s.duration)}
        </Pill>
      </header>

      {/* Split deck layout: Left = mixer controls & Up next; Right = 16:9 HD video stage */}
      <div className="grid flex-1 grid-cols-1 items-center gap-4 md:min-h-0 md:grid-cols-2 md:gap-5 md:overflow-hidden">
        {/* Left console */}
        <section className="panel no-scrollbar flex min-w-0 flex-col gap-3 rounded-2xl p-4 md:max-h-full md:overflow-y-auto md:p-5">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] text-lime uppercase">
                <EqIcon paused={stopped} className="h-3" />
                Deck {'AB'[s.live]} · Live
              </span>
              <div className="flex items-center gap-1.5">
                {song && (
                  <button
                    type="button"
                    onClick={handleLike}
                    aria-pressed={liked}
                    aria-label={liked ? 'Unlike song' : 'Like song'}
                    title={liked ? 'Remove from liked songs' : 'Save to liked songs (L)'}
                    className={`flex size-7 items-center justify-center rounded-md border text-xs transition-colors ${
                      liked
                        ? 'border-lime bg-lime text-ink'
                        : 'border-line bg-ink text-white/70 hover:border-lime hover:text-lime'
                    }`}
                  >
                    {liked ? '♥' : '♡'}
                  </button>
                )}
                {song && (
                  <button
                    type="button"
                    onClick={() => { engine.replay(); flash('Replaying from hook'); }}
                    aria-label="Replay from hook"
                    title="Replay from hook (R)"
                    className="flex size-7 items-center justify-center rounded-md border border-line bg-ink text-xs text-white/70 transition-colors hover:border-lime hover:text-lime"
                  >
                    ↺
                  </button>
                )}
                {song && (
                  <span className="hidden items-center gap-1.5 rounded-md border border-line bg-ink px-2 py-0.5 text-[10px] font-semibold tracking-wider text-white/75 uppercase sm:flex">
                    <span className="text-lime tabular-nums">{song.energy}/10</span>
                    <EnergyBars value={song.energy} compact />
                  </span>
                )}
              </div>
            </div>
            <div key={song?._id ?? 'empty'}>
              <h2 className="display truncate text-3xl leading-[1.03] md:text-[2.2rem] lg:text-[2.6rem]">
                {song?.title ?? 'Nothing cued'}
              </h2>
              <p className="mt-1 truncate text-sm text-white/60 md:text-base">
                {song?.artists.join(', ') ?? ' '}
              </p>
            </div>
          </div>

          {song && <Waveform song={song} time={s.time} duration={s.duration} onMove={onMove} compact />}

          {/* Mixer controls */}
          <div className="space-y-2.5 rounded-xl border border-line bg-ink p-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-36 flex-1 items-center gap-2.5">
                <button
                  type="button"
                  onClick={engine.toggleMute}
                  aria-label={s.muted ? 'Unmute' : 'Mute'}
                  className="text-xs font-semibold tracking-wider text-white/75 uppercase hover:text-lime"
                >
                  {s.muted || s.volume === 0 ? 'Muted' : 'Vol'}
                </button>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={s.muted ? 0 : s.volume}
                  onChange={(e) => engine.setVolume(e.target.value)}
                  aria-label="Master volume"
                  className="w-full accent-lime"
                />
                <span className="w-9 text-right text-xs font-semibold tabular-nums text-white/65">
                  {s.muted ? 0 : s.volume}%
                </span>
              </div>
              <div className="flex items-center gap-1" role="group" aria-label="Crossfade duration">
                <span className="mr-1 text-[10px] font-semibold tracking-wider text-white/45 uppercase">Fade</span>
                {FADE_OPTIONS.map((ms) => (
                  <button
                    key={ms}
                    type="button"
                    onClick={() => { engine.setFadeMs(ms); flash(`Crossfade set to ${ms / 1000}s`); }}
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums transition-colors ${
                      s.fadeMs === ms
                        ? 'bg-lime text-ink'
                        : 'bg-panel-hi text-white/65 hover:text-white'
                    }`}
                  >
                    {ms / 1000}s
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
              <div className="flex items-center gap-1" role="group" aria-label="Mix style">
                {MIX_STYLES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    title={m.hint}
                    onClick={() => { engine.setMixStyle(m.id); flash(`Mix mode: ${m.label}`); }}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      s.mixStyle === m.id
                        ? 'bg-lime text-ink'
                        : 'bg-panel-hi text-white/65 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                aria-pressed={s.sfxEnabled}
                title="Subtle transition sweep between songs"
                onClick={() => { engine.toggleSfx(); flash(!s.sfxEnabled ? 'Transition sweep ON' : 'Transition sweep OFF'); }}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  s.sfxEnabled
                    ? 'border-lime/50 bg-lime/10 text-lime'
                    : 'border-line bg-panel text-white/55 hover:text-white'
                }`}
              >
                FX {s.sfxEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Hardware A <-> B crossfader bar */}
            <div className="flex items-center gap-2 pt-0.5" aria-hidden="true">
              <span className={`display text-xs ${s.live === 0 ? 'text-lime' : 'text-white/35'}`}>A</span>
              <div className="relative h-1.5 flex-1 rounded-full bg-panel-hi">
                <span
                  className="absolute top-1/2 h-3.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-sm bg-lime transition-[left] duration-75"
                  style={{
                    left: `${
                      s.mixing
                        ? (s.live === 1 ? s.fadeProgress : 1 - s.fadeProgress) * 100
                        : s.live === 1
                          ? 100
                          : 0
                    }%`,
                  }}
                />
              </div>
              <span className={`display text-xs ${s.live === 1 ? 'text-lime' : 'text-white/35'}`}>B</span>
            </div>
          </div>

          {/* Up Next card */}
          <div className="rounded-xl border border-line bg-ink px-3.5 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-semibold tracking-[0.12em] text-white/45 uppercase">
                  {s.mixing ? 'Fading in' : 'Up next'}
                </span>
                {next ? (
                  <div className="flex items-baseline gap-2">
                    <p className="display truncate text-lg leading-tight">{next.title}</p>
                    <p className="hidden truncate text-xs text-white/55 sm:block">{next.artists.join(', ')}</p>
                  </div>
                ) : (
                  <p className="text-xs text-white/50">Loading more matching songs…</p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {next && (
                  <span className="hidden rounded-md border border-line bg-panel px-2 py-0.5 text-[10px] font-semibold tabular-nums text-lime sm:inline">
                    {clock(next.cueIn)}–{clock(next.cueOut)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setQueueOpen(true)}
                  className="rounded-md border border-line bg-panel px-2.5 py-1 text-[11px] font-semibold text-white/85 transition-colors hover:border-lime hover:text-lime"
                >
                  Queue ({s.queue.length})
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Right half: clean 16:9 HD video stage */}
        <section aria-label="Live video" className="relative flex min-w-0 flex-col justify-center">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-white/60 uppercase">
              <span className="size-2 rounded-full bg-lime" />
              Deck {'AB'[s.live]} · Video
            </span>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="rounded-md border border-line bg-panel px-3 py-1 text-xs font-semibold text-white/85 transition-colors hover:border-lime hover:text-lime"
            >
              Fullscreen
            </button>
          </div>
          <div
            ref={stageRef}
            className="deck-stage overflow-hidden rounded-2xl border border-line bg-black"
          >
            {[hostA, hostB].map((host, i) => {
              const isLive = s.live === i;
              const opacity = s.mixing
                ? isLive
                  ? Math.max(0, Math.min(1, s.fadeProgress))
                  : Math.max(0, Math.min(1, 1 - s.fadeProgress))
                : isLive
                  ? 1
                  : 0;
              return (
                <div
                  key={i}
                  ref={host}
                  aria-hidden={!isLive}
                  style={{ opacity }}
                  className={`deck-video transition-opacity duration-150 ${isLive ? 'z-10' : 'z-0'}`}
                />
              );
            })}
            {s.mixing && (
              <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-1 bg-white/15">
                <div
                  className="h-full bg-lime"
                  style={{ width: `${Math.round(s.fadeProgress * 100)}%` }}
                />
              </div>
            )}
            {s.mixing && song && (
              <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-30 flex items-center justify-between gap-3 rounded-xl border border-line bg-ink/90 px-3.5 py-2">
                <div className="flex min-w-0 items-center gap-3">
                  <EqIcon className="h-3.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold tracking-[0.12em] text-lime uppercase">
                      {s.mixStyle === 'drop' ? 'Quick Cut' : s.mixStyle === 'smooth' ? 'Smooth' : 'Blend'} · {Math.round(s.fadeProgress * 100)}%
                    </p>
                    <p className="truncate text-sm font-semibold text-white">
                      {s.prevSong ? <><span className="text-white/55">{s.prevSong.title}</span> → {song.title}</> : song.title}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md border border-lime/50 bg-lime/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-lime uppercase">
                  Deck {'AB'[s.live]}
                </span>
              </div>
            )}
            <button
              type="button"
              aria-label={stopped ? 'Resume playback' : 'Pause playback'}
              onClick={engine.toggle}
              onDoubleClick={toggleFullscreen}
              className="group absolute inset-0 z-20 flex cursor-pointer items-center justify-center bg-transparent"
            >
              {stopped && (
                <span className="flex size-18 items-center justify-center rounded-full border border-lime bg-ink/90 text-2xl text-lime transition group-hover:scale-105">
                  ▶
                </span>
              )}
            </button>
          </div>
        </section>
      </div>

      {/* Bottom transport bar */}
      <footer className="panel-strong shrink-0 rounded-xl px-3.5 py-2.5">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-lime px-2 py-0.5 text-xs font-bold text-ink uppercase">
            DJ
          </span>
          <div className="ticker-mask min-w-40 flex-1 overflow-hidden" role="status" aria-label={line}>
            <div aria-hidden="true" className="flex w-max animate-ticker text-sm font-medium whitespace-nowrap text-white/80">
              <span className="pr-20">{line}</span><span className="pr-20">{line}</span>
              <span className="pr-20">{line}</span><span className="pr-20">{line}</span>
            </div>
          </div>
          <Pill onClick={engine.removeNext} disabled={!next || s.mixing} className="px-3 py-1 text-xs">
            Remove next
          </Pill>
          <Pill active onClick={() => setSearching(true)} className="px-3 py-1 text-xs">
            + Play next
          </Pill>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {stopped ? (
            <BigButton compact onClick={engine.toggle} className="col-span-2">
              {s.status === 'blocked' ? 'Tap to start sound' : 'Resume mix'}
            </BigButton>
          ) : (
            <>
              <BigButton compact onClick={engine.skip} disabled={!next || s.mixing}>
                Skip next →
              </BigButton>
              <BigButton
                compact
                ghost
                aria-pressed={s.full}
                onClick={engine.toggleFull}
                disabled={s.mixing}
                className="px-2"
              >
                {s.full ? 'Play hook only' : 'Play full song'}
              </BigButton>
            </>
          )}
        </div>
      </footer>

      {/* Toast feedback */}
      {toast && (
        <div
          role="status"
          className="panel-strong fixed top-16 left-1/2 z-50 -translate-x-1/2 rounded-lg border-lime/60 px-4 py-1.5 text-sm font-semibold text-lime"
        >
          {toast}
        </div>
      )}

      {/* Up Next Queue Drawer */}
      {queueOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75" onClick={() => setQueueOpen(false)}>
          <aside
            aria-label="Up next queue"
            onClick={(e) => e.stopPropagation()}
            className="panel-strong flex h-full w-full max-w-md flex-col border-l border-line p-5"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="display text-3xl">Up Next</h2>
                <p className="text-xs text-white/55">{s.queue.length} songs queued</p>
              </div>
              <button
                type="button"
                aria-label="Close queue"
                onClick={() => setQueueOpen(false)}
                className="size-9 rounded-full border border-line text-white/80 hover:border-lime hover:text-lime"
              >
                ✕
              </button>
            </div>
            <ol className="flex-1 divide-y divide-line overflow-y-auto pr-1">
              {s.queue.map((item, i) => (
                <li key={`${item._id}-${i}`} className="flex items-center gap-2.5 py-2.5">
                  <span className="w-5 text-center text-xs font-semibold tabular-nums text-white/40">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="display truncate text-lg leading-tight">{item.title}</p>
                    <p className="truncate text-xs text-white/55">{item.artists.join(', ')}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={i === 0}
                      aria-label={`Move ${item.title} up`}
                      onClick={() => engine.moveInQueue(i, i - 1)}
                      className="rounded-md border border-line px-1.5 py-1 text-xs text-white/70 hover:border-lime disabled:opacity-25"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={i === s.queue.length - 1}
                      aria-label={`Move ${item.title} down`}
                      onClick={() => engine.moveInQueue(i, i + 1)}
                      className="rounded-md border border-line px-1.5 py-1 text-xs text-white/70 hover:border-lime disabled:opacity-25"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      aria-label={`Play ${item.title} now`}
                      onClick={() => { engine.playFromQueue(i); setQueueOpen(false); }}
                      className="rounded-md bg-lime px-2 py-1 text-xs font-bold text-ink"
                    >
                      ▶
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${item.title}`}
                      onClick={() => engine.removeFromQueue(i)}
                      className="rounded-md border border-line px-1.5 py-1 text-xs text-white/60 hover:border-red-400 hover:text-red-300"
                    >
                      ✕
                    </button>
                  </div>
                </li>
              ))}
              {!s.queue.length && <p className="py-8 text-center text-sm text-white/50">Queue is empty.</p>}
            </ol>
          </aside>
        </div>
      )}

      {/* Keyboard Shortcuts Modal */}
      {helpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onClick={() => setHelpOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="panel-strong w-full max-w-sm rounded-2xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="display text-2xl">Shortcuts</h2>
              <button
                type="button"
                aria-label="Close shortcuts"
                onClick={() => setHelpOpen(false)}
                className="size-8 rounded-full border border-line hover:border-lime"
              >
                ✕
              </button>
            </div>
            <ul className="space-y-2.5 text-sm">
              {SHORTCUTS.map(([key, desc]) => (
                <li key={key} className="flex items-center justify-between gap-3">
                  <span className="text-white/75">{desc}</span>
                  <kbd className="rounded-md border border-line bg-panel px-2.5 py-0.5 font-mono text-xs font-semibold text-lime">
                    {key}
                  </kbd>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {searching && (
        <SongSearch
          title="Play next"
          onClose={() => setSearching(false)}
          onPick={(x) => {
            engine.playNext(withMyCues([x])[0]);
            flash(`Queued next: ${x.title}`);
          }}
        />
      )}
    </main>
  );
}
