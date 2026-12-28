import { useRef, useState } from 'react';
import { clock } from '../lib/options.js';

const BARS = 88;

/** Decorative waveform bars, deterministic per videoId. YouTube exposes no audio buffer. */
function barsFor(videoId) {
  let seed = [...videoId].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  return Array.from({ length: BARS }, (_, i) => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const swell = 0.5 + 0.5 * Math.sin(i / 7 + (seed % 7) / 10);
    return 14 + 78 * swell * (0.5 + (seed % 1000) / 2000);
  });
}

export default function Waveform({ song, time, duration, onMove, compact = false }) {
  const box = useRef(null);
  const [drag, setDrag] = useState(null);
  const pct = (t) => `${duration ? Math.min(100, Math.max(0, (t / duration) * 100)) : 0}%`;
  const at = (e) => {
    const r = box.current.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * duration;
  };
  const now = drag ?? time;
  const hookLen = Math.max(0, (song.cueOut ?? 0) - (song.cueIn ?? 0));

  return (
    <div className={`rounded-xl border border-line bg-ink ${compact ? 'px-3 py-2.5' : 'p-3.5 md:p-4'}`}>
      <div className={`${compact ? 'mb-2' : 'mb-3'} flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold tracking-wider uppercase`}>
        <span className="rounded-md border border-lime/40 bg-lime/10 px-2 py-0.5 text-lime tabular-nums">
          {drag === null ? `IN ${clock(song.cueIn)} · OUT ${clock(song.cueOut)}` : `SEEK ${clock(drag)}`}
        </span>
        <span className="text-white/50 tabular-nums">
          {clock(now)} / {clock(duration)} · {clock(hookLen)} hook
        </span>
      </div>
      <div
        ref={box}
        role="slider"
        tabIndex={0}
        aria-label="Start point"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(now)}
        aria-valuetext={clock(now)}
        className={`relative flex ${compact ? 'h-10' : 'h-20'} cursor-ew-resize touch-none items-center gap-[2px] select-none`}
        onPointerDown={(e) => {
          if (!duration) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setDrag(at(e));
        }}
        onPointerMove={(e) => drag !== null && setDrag(at(e))}
        onPointerUp={() => {
          if (drag !== null) onMove(drag);
          setDrag(null);
        }}
        onPointerCancel={() => setDrag(null)}
        onKeyDown={(e) => {
          const step = { ArrowLeft: -5, ArrowRight: 5 }[e.key];
          if (step) onMove(time + step);
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 rounded-sm bg-lime/10"
          style={{
            left: pct(song.cueIn),
            width: `${duration ? Math.max(0, Math.min(100, ((song.cueOut - song.cueIn) / duration) * 100)) : 0}%`,
          }}
        />
        {barsFor(song.videoId).map((h, i) => {
          const t = (i / BARS) * duration;
          const inside = t >= song.cueIn && t <= song.cueOut;
          const passed = t <= now;
          return (
            <span
              key={i}
              style={{ height: `${h}%` }}
              className={`relative flex-1 rounded-sm transition-colors ${
                inside
                  ? passed
                    ? 'bg-lime'
                    : 'bg-white/75'
                  : passed
                    ? 'bg-white/35'
                    : 'bg-white/15'
              }`}
            />
          );
        })}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-[2px] bg-lime"
          style={{ left: pct(song.cueIn) }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-[2px] bg-lime"
          style={{ left: pct(song.cueOut) }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-y-1 w-[2px] -translate-x-1/2 bg-white"
          style={{ left: pct(now) }}
        />
      </div>
      {!compact && (
        <p className="mt-2.5 text-xs text-white/45">
          Drag anywhere on the bar to move where the song starts.
        </p>
      )}
    </div>
  );
}
