import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { rememberCue, withMyCues } from '../lib/cues.js';
import { DeckEngine } from '../lib/DeckEngine.js';
import { clock, describe } from '../lib/options.js';
import SongSearch from './SongSearch.jsx';
import Waveform from './Waveform.jsx';
import { BigButton, Pill } from './ui.jsx';

function agentLine(s, song, next) {
  if (s.error) return s.error;
  if (s.status === 'loading') return s.mixing ? `Mixing into ${song.title}` : 'Warming up the decks';
  if (s.status === 'blocked') return 'Your browser needs one tap before it plays sound';
  if (s.status === 'paused') return `Paused at ${clock(s.time)}. Resume carries on from here`;
  if (s.status === 'ended') return 'That was the last song';
  if (s.mixing) return `Mixing into ${song.title}`;
  if (s.full) return `Playing all of ${song.title}`;
  const then = next ? `, then ${next.title}` : '';
  return `Energy ${song.energy} of 10. Leaving ${song.title} at ${clock(song.cueOut)}${then}`;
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
  const [searching, setSearching] = useState(false);
  const [saved, setSaved] = useState('');

  useEffect(() => {
    engine.mount([hostA.current, hostB.current]);
    return () => engine.destroy();
  }, [engine]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== 'Space' || e.target.closest('input, button, a, dialog, [role=slider]')) return;
      e.preventDefault();
      engine.toggle();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [engine]);

  const song = s.decks[s.live];
  const next = s.queue[0];
  const stopped = s.status === 'paused' || s.status === 'blocked';
  const line = agentLine(s, song, next);

  const onMove = (time) => {
    const cueIn = engine.moveStart(time);
    if (cueIn === null) return;
    rememberCue(song._id, cueIn);
    api(`/songs/${song._id}/cue`, { method: 'POST', body: { cueIn } }).catch(() => {});
  };

  const save = async () => {
    try {
      await api('/sets', { method: 'POST', body: { name: describe(answers), answers, songs: songs.map((x) => x._id) } });
      setSaved('Saved ✓');
    } catch (e) {
      setSaved(e.message);
    }
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-7xl flex-col px-5 pt-5 md:px-8">
      <header className="flex flex-wrap items-center gap-3">
        <span className="display mr-auto text-3xl text-lime">Party DJ</span>
        <Pill onClick={onExit} className="max-w-full truncate">{describe(answers)} <span className="text-lime">Change</span></Pill>
        {user && <Pill onClick={save} disabled={saved === 'Saved ✓'}>{saved || 'Save set'}</Pill>}
        <Pill onClick={engine.toggle} aria-label={stopped ? 'Resume (space)' : 'Pause (space)'} className="tabular-nums">
          {stopped ? '▶' : '❚❚'} {clock(s.time)} / {clock(s.duration)}
        </Pill>
      </header>

      <div className={`my-5 grid flex-1 content-start gap-6 lg:gap-10 md:transition-[grid-template-columns] md:duration-700 ${
        s.live === 0 ? 'md:grid-cols-[1.7fr_1fr]' : 'md:grid-cols-[1fr_1.7fr]'
      }`}>
        {[hostA, hostB].map((host, i) => {
          const isLive = s.live === i;
          const deck = s.decks[i];
          return (
            <section key={i} aria-label={`Deck ${'AB'[i]}`}
              className={`min-w-0 transition-opacity duration-700 ${isLive ? 'order-1' : 'order-2 opacity-60'} md:order-none`}>
              <p className="display mb-2 text-xl text-white/60">
                Deck {'AB'[i]}{' '}
                <span className={isLive ? 'text-lime' : ''}>{isLive ? '● Live' : s.mixing ? '○ Fading out' : '○ Up next'}</span>
              </p>
              <h2 className={`display truncate leading-tight ${isLive ? 'text-4xl md:text-6xl' : 'text-3xl'}`}>{deck?.title ?? 'Nothing cued'}</h2>
              <p className="mb-4 truncate text-lg text-white/60">{deck?.artists.join(', ') ?? ' '}</p>
              {isLive && deck && (
                <div className="mb-5"><Waveform song={deck} time={s.time} duration={s.duration} onMove={onMove} /></div>
              )}
              {/* YouTube requires its player to stay visible and at least 200px tall. */}
              <div ref={host} className="deck-video aspect-video min-h-50 w-full overflow-hidden rounded-2xl bg-white/5" />
            </section>
          );
        })}
      </div>

      <div className="sticky bottom-0 z-10 -mx-5 bg-ink px-5 pb-5 md:-mx-8 md:px-8">
        <div className="flex flex-wrap items-center gap-3 border-y-2 border-white/15 py-3">
          <span className="display text-2xl text-lime">DJ</span>
          <div className="min-w-40 flex-1 overflow-hidden" role="status" aria-label={line}>
            <div aria-hidden="true" className="display flex w-max animate-ticker text-xl whitespace-nowrap">
              <span className="pr-20">{line}</span><span className="pr-20">{line}</span>
              <span className="pr-20">{line}</span><span className="pr-20">{line}</span>
            </div>
          </div>
          <Pill onClick={engine.removeNext} disabled={!next || s.mixing}>✕ Remove next</Pill>
          <Pill onClick={() => setSearching(true)} className="border-lime text-lime">+ Play next</Pill>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4">
          {stopped ? (
            <BigButton onClick={engine.toggle} className="col-span-2">▶ {s.status === 'blocked' ? 'Tap to play' : 'Resume'}</BigButton>
          ) : (
            <>
              <BigButton onClick={engine.skip} disabled={!next || s.mixing}>Skip</BigButton>
              <BigButton ghost aria-pressed={s.full} onClick={engine.toggleFull} disabled={s.mixing} className="px-2">
                {s.full ? 'Best part' : 'Play full'}
              </BigButton>
            </>
          )}
        </div>
      </div>
      {searching && (
        <SongSearch title="Play next" onClose={() => setSearching(false)} onPick={(x) => engine.playNext(withMyCues([x])[0])} />
      )}
    </main>
  );
}
