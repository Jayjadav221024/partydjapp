import { useEffect, useMemo, useState } from 'react';
import { BigButton, ErrorText, Field, Header, Page, Title } from '../components/ui.jsx';
import { api } from '../lib/api.js';

const PRESET_LANGUAGES = [
  'Hindi', 'Punjabi', 'English', 'Tamil', 'Telugu', 'Malayalam',
  'Kannada', 'Marathi', 'Gujarati', 'Bengali', 'Haryanvi',
  'Bhojpuri', 'Rajasthani', 'Korean', 'Spanish', 'Other',
];

const PRESET_GENRES = [
  'Party', 'Dance', 'Pop', 'Romantic', 'Wedding', 'Garba', 'Folk',
  'Lavani', 'Kuthu', 'Mass', 'Melody', 'Retro', 'EDM', 'Hip-Hop',
  'Desi Hip-Hop', 'Rock', 'Indie', 'R&B', 'Lo-Fi', 'Devotional',
  'K-Pop', 'Latin', 'Afrobeats', 'Instrumental', 'Sufi', 'Sad',
  'Gym', 'Love', 'Other',
];

export default function AddSong() {
  const [catalog, setCatalog] = useState([]);
  const [error, setError] = useState('');
  const [added, setAdded] = useState('');
  const [energy, setEnergy] = useState(7);
  const [languageChoice, setLanguageChoice] = useState('Hindi');
  const [customLanguage, setCustomLanguage] = useState('');
  const [genreChoice, setGenreChoice] = useState('Party');
  const [customGenre, setCustomGenre] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/songs/catalog').then((d) => setCatalog(d.languages)).catch(() => {});
  }, []);

  const languageOptions = useMemo(() => {
    const set = new Set([...PRESET_LANGUAGES, ...catalog.map((l) => l.name)]);
    set.delete('Other');
    return [...set, 'Other'];
  }, [catalog]);

  const genreOptions = useMemo(() => {
    const set = new Set([
      ...PRESET_GENRES,
      ...catalog.flatMap((l) => l.genres.map((g) => g.name)),
    ]);
    set.delete('Other');
    return [...set, 'Other'];
  }, [catalog]);

  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const raw = Object.fromEntries(new FormData(form));
    const language = languageChoice === 'Other'
      ? (customLanguage.trim() || 'Other')
      : languageChoice;
    const genre = genreChoice === 'Other'
      ? (customGenre.trim() || 'Other')
      : genreChoice;

    setBusy(true);
    setError('');
    setAdded('');
    try {
      const d = await api('/songs', {
        method: 'POST',
        body: { ...raw, language, genre, energy },
      });
      setAdded(`Added ${d.song.title} (${d.song.language} · ${d.song.genres.join(', ')})`);
      form.reset();
      setEnergy(7);
      setCustomLanguage('');
      setCustomGenre('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page className="max-w-xl">
      <Header />
      <Title eyebrow="Personal library" sub="Paste a YouTube link. Only you will see songs you add here.">
        Add a song
      </Title>
      <form onSubmit={submit} className="panel space-y-5 rounded-2xl p-6 md:p-7">
        <Field label="YouTube link" name="url" required placeholder="https://www.youtube.com/watch?v=..." />
        <Field label="Song title (leave blank to use YouTube title)" name="title" maxLength={120} />
        <Field label="Artists (comma separated)" name="artists" placeholder="e.g. Arijit Singh, Shilpa Rao" />

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-white/70">Language</span>
            <select
              value={languageChoice}
              onChange={(e) => setLanguageChoice(e.target.value)}
              className="w-full rounded-xl border border-line bg-ink px-4 py-2.5 text-base text-white outline-none focus:border-lime"
            >
              {languageOptions.map((lang) => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-white/70">Style / Genre</span>
            <select
              value={genreChoice}
              onChange={(e) => setGenreChoice(e.target.value)}
              className="w-full rounded-xl border border-line bg-ink px-4 py-2.5 text-base text-white outline-none focus:border-lime"
            >
              {genreOptions.map((genre) => (
                <option key={genre} value={genre}>{genre}</option>
              ))}
            </select>
          </label>
        </div>

        {languageChoice === 'Other' && (
          <Field
            label="Custom language (optional — defaults to Other)"
            value={customLanguage}
            onChange={(e) => setCustomLanguage(e.target.value)}
            maxLength={40}
            placeholder="e.g. French, Arabic, Odia, Sindhi..."
          />
        )}

        {genreChoice === 'Other' && (
          <Field
            label="Custom style / genre (optional — defaults to Other)"
            value={customGenre}
            onChange={(e) => setCustomGenre(e.target.value)}
            maxLength={40}
            placeholder="e.g. Jazz, Synthwave, Acoustic, Mashup..."
          />
        )}

        <Field label="Best part starts at (seconds)" name="cueIn" type="number" min={0} max={3600} defaultValue={30} />

        <label className="block">
          <span className="mb-2 flex items-center justify-between text-sm font-medium text-white/70">
            <span>Energy level</span>
            <span className="font-semibold text-lime tabular-nums">{energy} / 10</span>
          </span>
          <input
            type="range"
            name="energy"
            min={1}
            max={10}
            value={energy}
            onChange={(e) => setEnergy(Number(e.target.value))}
            className="w-full accent-lime"
          />
        </label>

        <ErrorText>{error}</ErrorText>
        {added && <p role="status" className="text-sm font-semibold text-lime">{added}</p>}
        <BigButton type="submit" disabled={busy} className="w-full">
          {busy ? 'Adding...' : 'Add song'}
        </BigButton>
      </form>
    </Page>
  );
}
