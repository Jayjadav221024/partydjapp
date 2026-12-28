import { useState } from 'react';
import { clock, describe, shuffle } from '../lib/options.js';
import SongSearch from './SongSearch.jsx';
import { BigButton, EnergyBars, Header, Page, Pill, Title, ytThumb } from './ui.jsx';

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
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 rounded-lg border border-line bg-panel px-3.5 py-1.5 text-sm font-medium text-white/80 transition-colors hover:border-white/35 hover:text-white"
      >
        ← Change answers
      </button>
      <Title eyebrow={`${songs.length} tracks queued`} sub={`${describe(answers)} — drag rows to reorder before playing.`}>
        Your set is ready
      </Title>
      <div className="mb-6 flex flex-wrap gap-2.5">
        <Pill active onClick={() => setSearching(true)}>+ Add a song</Pill>
        <Pill disabled={songs.length < 2} onClick={() => setSongs(shuffle(songs))}>Shuffle order</Pill>
      </div>

      <ol
        className="panel divide-y divide-line overflow-hidden rounded-2xl"
        onPointerMove={onDrag}
        onPointerUp={() => setDragging(null)}
        onPointerCancel={() => setDragging(null)}
      >
        {songs.map((s, i) => (
          <li
            key={s._id}
            data-row={i}
            className={`flex items-center gap-3 px-4 py-3 transition-colors md:gap-4 md:px-5 ${
              dragging === i ? 'bg-lime/15' : 'hover:bg-panel-hi'
            }`}
          >
            <button
              type="button"
              aria-label={`Move ${s.title}. Use the up and down arrow keys.`}
              className="cursor-grab touch-none px-1.5 py-2 text-xl leading-none text-white/40 select-none hover:text-lime active:cursor-grabbing"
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
            >
              ⠿
            </button>
            <span className="hidden w-6 text-center text-sm font-semibold tabular-nums text-white/40 sm:inline">
              {String(i + 1).padStart(2, '0')}
            </span>
            <img
              src={ytThumb(s.videoId)}
              alt=""
              loading="lazy"
              className="hidden h-12 w-20 shrink-0 rounded-lg bg-ink object-cover sm:block"
            />
            <div className="min-w-0 flex-1">
              <p className="display truncate text-xl leading-tight md:text-2xl">{s.title}</p>
              <p className="truncate text-sm text-white/55">{s.artists.join(', ')}</p>
            </div>
            <span className="hidden md:block">
              <EnergyBars value={s.energy} compact />
            </span>
            <span className="hidden w-24 text-right text-xs font-semibold tabular-nums text-lime sm:block">
              {clock(s.cueIn)}–{clock(s.cueOut)}
            </span>
            <button
              type="button"
              aria-label={`Remove ${s.title}`}
              onClick={() => setSongs(songs.filter((x) => x !== s))}
              className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-ink text-sm text-white/70 transition-colors hover:border-red-400 hover:text-red-300"
            >
              ✕
            </button>
          </li>
        ))}
      </ol>

      {!songs.length && (
        <div className="panel mt-6 rounded-2xl p-8 text-center">
          <p className="display text-2xl">No songs match those answers</p>
          <p className="mt-2 text-white/60">Go back and pick more languages or styles.</p>
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-ink/95 px-4 py-4 md:px-8">
        <BigButton disabled={!songs.length} onClick={onPlay} className="mx-auto block w-full max-w-6xl">
          Start the party →
        </BigButton>
      </div>
      {searching && (
        <SongSearch
          title="Add a song"
          onClose={() => setSearching(false)}
          onPick={(s) => setSongs([s, ...songs.filter((x) => x._id !== s._id)])}
        />
      )}
    </Page>
  );
}
