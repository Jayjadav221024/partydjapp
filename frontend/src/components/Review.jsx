import { useState } from 'react';
import { clock, describe } from '../lib/options.js';
import SongSearch from './SongSearch.jsx';
import { BigButton, EnergyBars, Header, Page, Pill, Title } from './ui.jsx';

const move = (list, from, to) => {
  if (to < 0 || to >= list.length || from === to) return list;
  const copy = [...list];
  copy.splice(to, 0, ...copy.splice(from, 1));
  return copy;
};

/** Reorder, remove and add songs before the set starts. */
export default function Review({ answers, songs, setSongs, onPlay, onBack }) {
  const [searching, setSearching] = useState(false);
  const [dragging, setDragging] = useState(null);

  const onDrag = (e) => {
    if (dragging === null) return;
    const row = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-row]');
    const to = row ? Number(row.dataset.row) : dragging;
    if (to !== dragging) {
      setSongs(move(songs, dragging, to));
      setDragging(to);
    }
  };

  return (
    <Page>
      <Header />
      <button type="button" onClick={onBack} className="display mb-3 text-2xl text-white/60 hover:text-white">← Change answers</button>
      <Title sub={`${describe(answers)} · ${songs.length} songs, and more keep coming`}>Your set is ready</Title>
      <Pill onClick={() => setSearching(true)}>+ Add a song</Pill>
      <ol className="mt-6" onPointerMove={onDrag} onPointerUp={() => setDragging(null)} onPointerCancel={() => setDragging(null)}>
        {songs.map((s, i) => (
          <li key={s._id} data-row={i}
            className={`flex items-center gap-3 border-b-2 border-white/10 py-3 md:gap-6 ${dragging === i ? 'bg-white/10' : ''}`}>
            <button
              type="button"
              aria-label={`Move ${s.title}. Use the up and down arrow keys.`}
              className="touch-none px-2 py-3 text-2xl leading-none text-white/50 select-none"
              onPointerDown={(e) => {
                e.currentTarget.releasePointerCapture?.(e.pointerId);
                setDragging(i);
              }}
              onKeyDown={(e) => {
                const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
                if (!step) return;
                e.preventDefault();
                setSongs(move(songs, i, i + step));
              }}
            >⠿</button>
            <span className="display w-7 text-2xl text-white/40">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <p className="display truncate text-2xl md:text-3xl">{s.title}</p>
              <p className="truncate text-white/60">{s.artists.join(', ')}</p>
            </div>
            <span className="hidden sm:block"><EnergyBars value={s.energy} /></span>
            <span className="display hidden w-28 text-right text-xl text-white/60 sm:block">{clock(s.cueIn)}–{clock(s.cueOut)}</span>
            <button type="button" aria-label={`Remove ${s.title}`} onClick={() => setSongs(songs.filter((x) => x !== s))}
              className="size-12 shrink-0 rounded-2xl border-2 border-white/25 text-xl hover:border-white">✕</button>
          </li>
        ))}
      </ol>
      {!songs.length && <p className="mt-6 text-xl text-white/60">No songs match those answers. Go back and pick more languages or styles.</p>}
      <div className="fixed inset-x-0 bottom-0 z-10 bg-linear-to-t from-ink via-ink/90 to-transparent px-5 pt-8 pb-5 md:px-10">
        <BigButton disabled={!songs.length} onClick={onPlay} className="mx-auto block w-full max-w-6xl">Start the party</BigButton>
      </div>
      {searching && (
        <SongSearch title="Add a song" onClose={() => setSearching(false)}
          onPick={(s) => setSongs([s, ...songs.filter((x) => x._id !== s._id)])} />
      )}
    </Page>
  );
}
