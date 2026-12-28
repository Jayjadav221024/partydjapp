import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { CROWDS, FUNCTIONS, MOODS } from '../lib/options.js';
import { BigButton, ErrorText, Header, Page, Pill, Tile, Title } from './ui.jsx';

const STEPS = ['language', 'genre', 'artist', 'mood', 'crowd'];
const WEDDING_STEPS = ['language', 'function'];
const toggle = (list, x) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

export default function Wizard({ answers, setAnswers, onDone, busy, error }) {
  const [catalog, setCatalog] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [step, setStep] = useState(0);
  const [wedding, setWedding] = useState(false);
  const [find, setFind] = useState('');
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    api('/songs/catalog').then(setCatalog).catch((e) => setLoadError(e.message));
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  const steps = wedding ? WEDDING_STEPS : STEPS;
  const name = steps[step];
  const update = (patch) => setAnswers({ ...answers, ...patch });
  const next = () => setStep(step + 1);
  const { languages, genres, artists } = answers;

  const picked = catalog?.languages.filter((l) => languages.includes(l.name)) ?? [];
  const matching = (catalog?.artists ?? []).filter(
    (a) =>
      a.languages.some((l) => languages.includes(l)) &&
      a.name.toLowerCase().includes(find.trim().toLowerCase())
  );
  const shownArtists = showAll || find ? matching : matching.slice(0, 24);

  const pickLanguage = (lang) => {
    const list = toggle(languages, lang);
    update({
      languages: list,
      genres: Object.fromEntries(Object.entries(genres).filter(([l]) => list.includes(l))),
      artists: artists.filter((a) =>
        catalog.artists.find((x) => x.name === a)?.languages.some((l) => list.includes(l))
      ),
    });
  };

  return (
    <Page>
      <Header><span>{step + 1} / {steps.length}</span></Header>
      {step > 0 && (
        <button type="button" onClick={() => setStep(step - 1)} className="display mb-3 text-2xl text-white/60 hover:text-white">
          ← Back
        </button>
      )}

      {name === 'language' && (
        <>
          <Title sub="Choose one language or mix a few.">
            {wedding ? 'Wedding music' : "What's the room into?"}
          </Title>
          <button
            type="button"
            aria-pressed={wedding}
            onClick={() => setWedding(!wedding)}
            className="display mb-8 rounded-full bg-linear-to-r from-amber-300 to-orange-500 px-6 py-2 text-xl text-red-950 shadow-lg shadow-orange-500/30"
          >
            {wedding ? '✕ Back to a normal party' : '🌼 Planning a wedding? →'}
          </button>
          <ErrorText>{loadError}</ErrorText>
          {!catalog && !loadError && <p className="text-white/60">Loading songs…</p>}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {catalog?.languages.map((l, i) => (
              <Tile key={l.name} name={l.name} hint={`${l.count} songs`} delay={i * 40}
                selected={languages.includes(l.name)} onClick={() => pickLanguage(l.name)} />
            ))}
          </div>
          <footer className="mt-10 flex flex-wrap gap-x-5 gap-y-2 text-white/50">
            <span>Music plays through YouTube</span>
            <Link to="/songs" className="underline hover:text-white">Song lists</Link>
            <Link to="/add" className="underline hover:text-white">Add a song</Link>
          </footer>
        </>
      )}

      {name === 'genre' && (
        <>
          <Title sub="Optional. Leave a language empty to use all of it.">Pick a style</Title>
          {picked.map((l) => (
            <section key={l.name} className="mb-8">
              <h2 className="display mb-3 text-2xl text-white/60">{l.name}</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {l.genres.map((g) => (
                  <Tile key={g.name} name={g.name} hint={`${g.count} songs`}
                    selected={!!genres[l.name]?.includes(g.name)}
                    onClick={() => update({ genres: { ...genres, [l.name]: toggle(genres[l.name] ?? [], g.name) } })} />
                ))}
              </div>
            </section>
          ))}
        </>
      )}

      {name === 'artist' && (
        <>
          <Title sub="Optional. Their songs get picked first.">Any favourite artists?</Title>
          <input
            value={find}
            onChange={(e) => setFind(e.target.value)}
            placeholder="Find an artist"
            aria-label="Find an artist"
            className="mb-6 w-full max-w-md rounded-2xl border-2 border-white/25 bg-transparent px-5 py-3 text-lg outline-none focus:border-lime"
          />
          <div className="flex flex-wrap gap-3">
            {shownArtists.map((a) => (
              <Pill key={a.name} aria-pressed={artists.includes(a.name)} active={artists.includes(a.name)}
                onClick={() => update({ artists: toggle(artists, a.name) })}>
                {a.name}
              </Pill>
            ))}
            {shownArtists.length < matching.length && (
              <button type="button" onClick={() => setShowAll(true)} className="px-3 text-white/60 underline">
                Show all {matching.length}
              </button>
            )}
          </div>
          {!matching.length && <p className="text-white/60">No artist found.</p>}
        </>
      )}

      {name === 'mood' && (
        <>
          <Title>How's the night going?</Title>
          <div className="grid gap-4 sm:grid-cols-2">
            {MOODS.map((m) => (
              <Tile key={m.id} tall name={m.name} hint={m.hint} selected={answers.mood === m.id}
                onClick={() => { update({ mood: m.id }); next(); }} />
            ))}
          </div>
        </>
      )}

      {(name === 'crowd' || name === 'function') && (
        <>
          <Title>{name === 'crowd' ? 'How big is the crowd?' : 'Which function?'}</Title>
          <div className="grid gap-4 sm:grid-cols-3">
            {(name === 'crowd' ? CROWDS : FUNCTIONS).map((c) => (
              <Tile key={c.id} tall name={c.name} hint={c.hint} disabled={busy}
                selected={answers[name] === c.id}
                onClick={() => {
                  const done = name === 'crowd'
                    ? { ...answers, crowd: c.id, function: undefined }
                    : { ...answers, function: c.id, genres: {}, artists: [] };
                  setAnswers(done);
                  onDone(done);
                }} />
            ))}
          </div>
          {busy && <p role="status" className="mt-6 text-xl text-white/60">Building your set…</p>}
          <ErrorText>{error}</ErrorText>
        </>
      )}

      {['language', 'genre', 'artist'].includes(name) && (
        <BigButton disabled={!languages.length} onClick={next} className="fixed right-5 bottom-5 left-5 z-10 shadow-2xl shadow-black sm:left-auto md:right-10">
          Next →
        </BigButton>
      )}
    </Page>
  );
}
