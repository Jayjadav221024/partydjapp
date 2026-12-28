import { useRef, useState } from 'react';
import { clock } from '../lib/options.js';

const BARS = 90;

/** Decorative bars, always the same for a song. YouTube gives no audio data. */
function barsFor(videoId) {
  let seed = [...videoId].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  return Array.from({ length: BARS }, (_, i) => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const swell = 0.5 + 0.5 * Math.sin(i / 7 + (seed % 7) / 10);
    return 12 + 80 * swell * (0.5 + (seed % 1000) / 2000);
  });
}

export default function Waveform({ song, time, duration, onMove }) {
  const box = useRef(null);
  const [drag, setDrag] = useState(null);
  const pct = (t) => `${duration ? Math.min(100, Math.max(0, (t / duration) * 100)) : 0}%`;
  const at = (e) => {
    const r = box.current.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * duration;
  };
  const now = drag ?? time;

  return (
    <div>
      <p className="display mb-2 text-lg text-lime">
        {drag === null ? `In ${clock(song.cueIn)} · Out ${clock(song.cueOut)}` : `Start at ${clock(drag)}`}
      </p>
      <div
        ref={box}
        role="slider"
        tabIndex={0}
        aria-label="Start point"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(now)}
        aria-valuetext={clock(now)}
        className="relative flex h-20 touch-none items-center gap-[2px] select-none"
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
        {barsFor(song.videoId).map((h, i) => {
          const t = (i / BARS) * duration;
          const inside = t >= song.cueIn && t <= song.cueOut;
          return (
            <span key={i} style={{ height: `${h}%` }}
              className={`flex-1 rounded-full ${inside ? (t <= now ? 'bg-lime' : 'bg-white/80') : 'bg-white/20'}`} />
          );
        })}
        <span className="absolute inset-y-0 w-[3px] bg-lime" style={{ left: pct(song.cueIn) }} />
        <span className="absolute inset-y-0 w-[3px] bg-lime" style={{ left: pct(song.cueOut) }} />
        <span className="absolute inset-y-0 w-1 rounded bg-white shadow-[0_0_12px_white]" style={{ left: pct(now) }} />
      </div>
      <p className="mt-2 text-sm text-white/50">Wrong part? Drag to the bit you love and it will be remembered.</p>
    </div>
  );
}
