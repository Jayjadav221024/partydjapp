import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';

/** Dialog to find one song in the library. */
export default function SongSearch({ title, onPick, onClose }) {
  const dialog = useRef(null);
  const [q, setQ] = useState('');
  const [songs, setSongs] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  useEffect(() => {
    setMessage('');
    if (!q.trim()) return setSongs(null);
    let stale = false;
    const timer = setTimeout(() => {
      api(`/songs?q=${encodeURIComponent(q.trim())}`)
        .then((d) => !stale && setSongs(d.songs))
        .catch((e) => !stale && setMessage(e.message));
    }, 200);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [q]);

  const request = () =>
    api('/songs/requests', { method: 'POST', body: { text: q.trim() } })
      .then(() => setMessage('Request saved.'))
      .catch((e) => setMessage(e.message));

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-label={title}
      className="m-auto w-[min(44rem,92vw)] rounded-3xl border-2 border-white/20 bg-ink p-6 text-white backdrop:bg-black/70 backdrop:backdrop-blur-sm md:p-8"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="display text-3xl">{title}</h2>
        <button type="button" aria-label="Close" onClick={() => dialog.current.close()} className="size-11 rounded-full border-2 border-white/25">✕</button>
      </div>
      <input
        autoFocus
        value={q}
        maxLength={60}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Song or artist"
        aria-label="Search songs"
        className="w-full rounded-2xl border-2 border-lime bg-transparent px-5 py-3 text-lg outline-none"
      />
      <ul className="mt-4 max-h-[45vh] overflow-y-auto">
        {songs?.map((s) => (
          <li key={s._id}>
            <button
              type="button"
              className="w-full rounded-xl px-3 py-2 text-left hover:bg-white/10"
              onClick={() => {
                onPick(s);
                dialog.current.close();
              }}
            >
              <span className="display block text-xl">{s.title}</span>
              <span className="text-white/60">{s.artists.join(', ')}</span>
            </button>
          </li>
        ))}
      </ul>
      {songs?.length === 0 && !message && (
        <p className="text-white/60">
          Not in the library.{' '}
          <button type="button" onClick={request} className="text-lime underline">Request it</button>
        </p>
      )}
      {message && <p role="status" className="text-white/70">{message}</p>}
    </dialog>
  );
}
