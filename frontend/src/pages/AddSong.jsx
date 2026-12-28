import { useEffect, useState } from 'react';
import { BigButton, ErrorText, Field, Header, Page, Title } from '../components/ui.jsx';
import { api } from '../lib/api.js';

export default function AddSong() {
  const [catalog, setCatalog] = useState([]);
  const [error, setError] = useState('');
  const [added, setAdded] = useState('');
  const [energy, setEnergy] = useState(7);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api('/songs/catalog').then((d) => setCatalog(d.languages)).catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    setBusy(true);
    setError('');
    setAdded('');
    try {
      const d = await api('/songs', { method: 'POST', body: Object.fromEntries(new FormData(form)) });
      setAdded(`Added ${d.song.title}`);
      form.reset();
      setEnergy(7);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page className="max-w-xl">
      <Header />
      <Title sub="Paste a YouTube link. Only you will see this song.">Add a song</Title>
      <form onSubmit={submit} className="space-y-5">
        <Field label="YouTube link" name="url" required placeholder="https://www.youtube.com/watch?v=…" />
        <Field label="Song title (empty: use YouTube's)" name="title" maxLength={120} />
        <Field label="Artists, separated by commas" name="artists" />
        <Field label="Language" name="language" required list="languages" maxLength={40} />
        <Field label="Style" name="genre" required list="genres" maxLength={40} />
        <Field label="Best part starts at (seconds)" name="cueIn" type="number" min={0} max={3600} defaultValue={30} />
        <label className="block">
          <span className="mb-2 block text-white/60">Energy: {energy} of 10</span>
          <input type="range" name="energy" min={1} max={10} value={energy} onChange={(e) => setEnergy(e.target.value)} className="w-full accent-lime" />
        </label>
        <datalist id="languages">{catalog.map((l) => <option key={l.name} value={l.name} />)}</datalist>
        <datalist id="genres">{[...new Set(catalog.flatMap((l) => l.genres.map((g) => g.name)))].map((g) => <option key={g} value={g} />)}</datalist>
        <ErrorText>{error}</ErrorText>
        {added && <p role="status" className="text-lg text-lime">{added}</p>}
        <BigButton type="submit" disabled={busy} className="w-full">Add song</BigButton>
      </form>
    </Page>
  );
}
