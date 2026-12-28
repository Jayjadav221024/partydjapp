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
      className="panel-strong m-auto w-[min(44rem,92vw)] rounded-2xl p-6 text-white backdrop:bg-black/75 md:p-7"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="display text-3xl">{title}</h2>
        <button type="button" aria-label="Close" onClick={() => dialog.current.close()} className="size-9 rounded-full border border-line hover:border-lime">✕</button>
      </div>
      <input
        autoFocus
        value={q}
        maxLength={60}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search song, artist, language, or style"
        aria-label="Search songs"
        className="w-full rounded-xl border border-lime bg-ink px-4 py-2.5 text-base outline-none placeholder:text-white/35"
      />
      <ul className="mt-4 max-h-[45vh] divide-y divide-line overflow-y-auto">
        {songs?.map((s) => (
          <li key={s._id}>
            <button
              type="button"
              className="w-full rounded-lg px-3 py-2.5 text-left hover:bg-panel-hi"
              onClick={() => {
                onPick(s);
                dialog.current.close();
              }}
            >
              <span className="display block text-xl">{s.title}</span>
              <span className="text-sm text-white/60">{s.artists.join(', ')} · {s.language}</span>
            </button>
          </li>
        ))}
      </ul>
      {songs?.length === 0 && !message && (
        <p className="mt-3 text-sm text-white/60">
          Not in the library.{' '}
          <button type="button" onClick={request} className="text-lime underline">Request it</button>
        </p>
      )}
      {message && <p role="status" className="mt-3 text-sm text-lime">{message}</p>}
    </dialog>
  );
}
