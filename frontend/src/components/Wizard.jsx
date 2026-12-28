import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { CROWDS, FUNCTIONS, MOODS } from '../lib/options.js';
import { getLikedSongs, getRecentSets } from '../lib/prefs.js';
import { BigButton, ErrorText, Header, Page, Pill, Tile, Title } from './ui.jsx';

const STEPS = ['language', 'genre', 'artist', 'mood', 'crowd'];
const WEDDING_STEPS = ['language', 'function'];
const STEP_LABELS = {
  language: 'Language',
  genre: 'Style',
  artist: 'Artists',
  mood: 'Vibe',
  crowd: 'Crowd',
  function: 'Function',
};
const toggle = (list, x) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

export default function Wizard({ answers, setAnswers, onDone, busy, error }) {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [step, setStep] = useState(0);
  const [wedding, setWedding] = useState(false);
  const [find, setFind] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [otherGenre, setOtherGenre] = useState({});
  const [recent, setRecent] = useState(() => getRecentSets());
  const [liked, setLiked] = useState(() => getLikedSongs());

  useEffect(() => {
    const sync = () => {
      setRecent(getRecentSets());
      setLiked(getLikedSongs());
    };
    window.addEventListener('party-dj-likes-changed', sync);
    return () => window.removeEventListener('party-dj-likes-changed', sync);
  }, []);

  useEffect(() => {
    document.title = 'Party DJ';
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
  const shownArtists = showAll || find ? matching : matching.slice(0, 28);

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

  const addCustomGenre = (langName, rawValue) => {
    const value = rawValue.trim();
    if (!value) return;
    const current = genres[langName] ?? [];
    if (!current.includes(value)) {
      update({ genres: { ...genres, [langName]: [...current, value] } });
    }
    setOtherGenre((prev) => ({ ...prev, [langName]: '' }));
  };

  return (
    <Page>
      <Header>
        <span>{step + 1} / {steps.length}</span>
      </Header>

      {/* Step progress rail */}
      <div className="mb-8 flex items-center gap-2" aria-label={`Step ${step + 1} of ${steps.length}`}>
        {steps.map((s, i) => (
          <button
            key={s}
            type="button"
            disabled={i > step && !languages.length}
            onClick={() => (i <= step ? setStep(i) : null)}
            className="flex-1 text-left"
          >
            <span
              className={`block h-1 w-full rounded-full transition-colors ${
                i <= step ? 'bg-lime' : 'bg-line'
              }`}
            />
            <span
              className={`mt-1.5 hidden text-[11px] font-semibold tracking-wider uppercase sm:block ${
                i === step ? 'text-lime' : i < step ? 'text-white/65' : 'text-white/35'
              }`}
            >
              {STEP_LABELS[s]}
            </span>
          </button>
        ))}
      </div>

      {step > 0 && (
        <button
          type="button"
          onClick={() => setStep(step - 1)}
          className="mb-5 inline-flex items-center gap-1.5 rounded-lg border border-line bg-panel px-3.5 py-1.5 text-sm font-medium text-white/80 transition-colors hover:border-white/35 hover:text-white"
        >
          ← Back
        </button>
      )}

      {name === 'language' && (
        <>
          <Title
            eyebrow={
              catalog
                ? `${catalog.totalSongs} songs · ${catalog.languages.length} languages`
                : 'Two-deck YouTube DJ mixer'
            }
            sub="Pick one or more languages to build a set. Tracks jump straight to their best part and crossfade live."
          >
            {wedding ? 'Wedding mode' : "What's the room into?"}
          </Title>

          <div className="mb-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-pressed={wedding}
              onClick={() => setWedding(!wedding)}
              className={`rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
                wedding
                  ? 'border-amber-400 bg-amber-400/15 text-amber-300'
                  : 'border-amber-400/50 bg-amber-400 text-ink hover:brightness-95'
              }`}
            >
              {wedding ? 'Back to normal party' : 'Wedding mode'}
            </button>
            <Link
              to="/songs"
              className="rounded-lg border border-line bg-panel px-4 py-2 text-sm font-semibold text-white/85 transition-colors hover:border-lime hover:text-lime"
            >
              Browse song lists →
            </Link>
            {languages.length > 0 && (
              <span className="ml-auto rounded-md border border-lime/40 bg-lime/10 px-3 py-1 text-xs font-semibold text-lime">
                {languages.length} selected
              </span>
            )}
          </div>

          <ErrorText>{loadError}</ErrorText>
          {!catalog && !loadError && (
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="panel h-28 animate-pulse rounded-2xl" />
              ))}
            </div>
          )}
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {catalog?.languages.map((l, i) => (
              <Tile
                key={l.name}
                name={l.name}
                hint={`${l.count} songs${l.energyLabel ? ` · ${l.energyLabel}` : ''}`}
                delay={i * 25}
                selected={languages.includes(l.name)}
                onClick={() => pickLanguage(l.name)}
              />
            ))}
          </div>

          {/* Jump back in: Recent sets & Liked songs */}
          {(recent.length > 0 || liked.length > 0) && (
            <section className="mt-12">
              <h2 className="display mb-3 text-xl text-white/75">Jump back in</h2>
              <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
                {liked.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      navigate('/', {
                        state: {
                          songs: liked,
                          answers: { languages: [], genres: {}, artists: [], mood: 'peak', crowd: 'medium', title: 'Liked Songs' },
                          startNow: true,
                        },
                      })
                    }
                    className="panel flex min-w-52 shrink-0 flex-col gap-1 rounded-xl border-lime/40 p-4 text-left transition-colors hover:border-lime hover:bg-panel-hi"
                  >
                    <span className="text-[11px] font-semibold tracking-wider text-lime uppercase">Favorites</span>
                    <span className="display text-2xl">Liked Songs</span>
                    <span className="text-xs text-white/55">{liked.length} tracks · Play →</span>
                  </button>
                )}
                {recent.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      navigate('/', {
                        state: {
                          songs: item.songs,
                          answers: { languages: [], genres: {}, artists: [], ...item.answers, title: item.title },
                          startNow: true,
                        },
                      })
                    }
                    className="panel flex min-w-52 max-w-64 shrink-0 flex-col gap-1 rounded-xl p-4 text-left transition-colors hover:border-white/35 hover:bg-panel-hi"
                  >
                    <span className="text-[11px] font-semibold tracking-wider text-white/45 uppercase">Recent set</span>
                    <span className="display truncate text-xl">{item.title}</span>
                    <span className="text-xs text-white/55">{item.count} tracks · Resume →</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <footer className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-5 text-xs text-white/45">
            <span>Plays via YouTube</span>
            <Link to="/songs" className="underline hover:text-lime">Song lists</Link>
            <Link to="/add" className="underline hover:text-lime">Add a song</Link>
          </footer>
        </>
      )}

      {name === 'genre' && (
        <>
          <Title eyebrow="Step 2 · Styles" sub="Optional. Leave a language empty to include every style, or choose Other for misc/custom genres.">
            Pick a style
          </Title>
          {picked.map((l) => {
            const hasOther = l.genres.some((g) => g.name.toLowerCase() === 'other');
            const selectedForLang = genres[l.name] ?? [];
            const customSelected = selectedForLang.filter(
              (g) => !l.genres.some((existing) => existing.name === g)
            );
            return (
              <section key={l.name} className="mb-10">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2.5">
                    <h2 className="display text-2xl text-lime md:text-3xl">{l.name}</h2>
                    <span className="text-sm text-white/45">{l.count} songs</span>
                  </div>
                  {selectedForLang.length > 0 && (
                    <button
                      type="button"
                      onClick={() => update({ genres: { ...genres, [l.name]: [] } })}
                      className="text-xs font-medium text-white/55 underline hover:text-white"
                    >
                      Clear selection
                    </button>
                  )}
                </div>
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {l.genres.map((g, i) => (
                    <Tile
                      key={g.name}
                      name={g.name}
                      hint={`${g.count} songs${g.energyLabel ? ` · ${g.energyLabel}` : ''}`}
                      delay={i * 20}
                      selected={selectedForLang.includes(g.name)}
                      onClick={() => update({ genres: { ...genres, [l.name]: toggle(selectedForLang, g.name) } })}
                    />
                  ))}
                  {!hasOther && (
                    <Tile
                      name="Other"
                      hint="Wildcards & uncategorized"
                      selected={selectedForLang.includes('Other')}
                      onClick={() => update({ genres: { ...genres, [l.name]: toggle(selectedForLang, 'Other') } })}
                    />
                  )}
                </div>
                {customSelected.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {customSelected.map((tag) => (
                      <Pill
                        key={tag}
                        active
                        onClick={() => update({ genres: { ...genres, [l.name]: toggle(selectedForLang, tag) } })}
                      >
                        {tag} ✕
                      </Pill>
                    ))}
                  </div>
                )}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addCustomGenre(l.name, otherGenre[l.name] ?? '');
                  }}
                  className="mt-3.5 flex max-w-sm gap-2"
                >
                  <input
                    value={otherGenre[l.name] ?? ''}
                    onChange={(e) => setOtherGenre((prev) => ({ ...prev, [l.name]: e.target.value }))}
                    placeholder="Add another style (e.g. Lo-Fi, Rock)…"
                    aria-label={`Add another style for ${l.name}`}
                    className="flex-1 rounded-lg border border-line bg-panel px-3.5 py-2 text-sm text-white outline-none placeholder:text-white/35 focus:border-lime"
                  />
                  <button
                    type="submit"
                    disabled={!(otherGenre[l.name] ?? '').trim()}
                    className="rounded-lg border border-line bg-panel-hi px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:border-lime hover:text-lime disabled:opacity-40"
                  >
                    + Add
                  </button>
                </form>
              </section>
            );
          })}
        </>
      )}

      {name === 'artist' && (
        <>
          <Title eyebrow="Step 3 · Artists" sub="Optional. Selected artists are moved to the front of your set.">
            Any favourite artists?
          </Title>
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <input
              value={find}
              onChange={(e) => setFind(e.target.value)}
              placeholder="Search artists…"
              aria-label="Find an artist"
              className="w-full max-w-md rounded-xl border border-line bg-panel px-4 py-2.5 text-base text-white outline-none placeholder:text-white/35 focus:border-lime"
            />
            {artists.length > 0 && (
              <span className="rounded-md border border-lime/40 bg-lime/10 px-3 py-1 text-xs font-semibold text-lime">
                {artists.length} picked
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {shownArtists.map((a) => (
              <Pill
                key={a.name}
                aria-pressed={artists.includes(a.name)}
                active={artists.includes(a.name)}
                onClick={() => update({ artists: toggle(artists, a.name) })}
              >
                {a.name}
                <span className="ml-1.5 text-xs opacity-60">{a.count}</span>
              </Pill>
            ))}
            {shownArtists.length < matching.length && (
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="rounded-full border border-dashed border-line px-4 py-1.5 text-sm text-white/70 transition-colors hover:border-lime hover:text-lime"
              >
                + Show all {matching.length}
              </button>
            )}
          </div>
          {!matching.length && <p className="mt-4 text-white/55">No artist found matching "{find}".</p>}
        </>
      )}

      {name === 'mood' && (
        <>
          <Title eyebrow="Step 4 · Mood" sub="Sets the energy curve from the first track to the last.">
            How's the night going?
          </Title>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {MOODS.map((m, i) => (
              <Tile
                key={m.id}
                tall
                delay={i * 30}
                name={m.name}
                hint={m.hint}
                selected={answers.mood === m.id}
                onClick={() => { update({ mood: m.id }); next(); }}
              />
            ))}
          </div>
        </>
      )}

      {(name === 'crowd' || name === 'function') && (
        <>
          <Title
            eyebrow={name === 'crowd' ? 'Final step · Crowd size' : 'Final step · Ceremony'}
            sub="Choose one to build your queue."
          >
            {name === 'crowd' ? 'How big is the crowd?' : 'Which function?'}
          </Title>
          <div className="grid gap-3.5 sm:grid-cols-3">
            {(name === 'crowd' ? CROWDS : FUNCTIONS).map((c, i) => (
              <Tile
                key={c.id}
                tall
                delay={i * 30}
                name={c.name}
                hint={c.hint}
                disabled={busy}
                selected={answers[name] === c.id}
                onClick={() => {
                  const done = name === 'crowd'
                    ? { ...answers, crowd: c.id, function: undefined }
                    : { ...answers, function: c.id, genres: {}, artists: [] };
                  setAnswers(done);
                  onDone(done);
                }}
              />
            ))}
          </div>
          {busy && (
            <div role="status" className="panel mt-6 inline-flex items-center gap-2.5 rounded-lg px-4 py-2 text-sm font-semibold text-lime">
              <span className="size-2 animate-pulse rounded-full bg-lime" />
              Building your set…
            </div>
          )}
          <ErrorText>{error}</ErrorText>
        </>
      )}

      {['language', 'genre', 'artist'].includes(name) && (
        <div className="fixed right-4 bottom-4 left-4 z-20 flex justify-end md:right-8">
          <BigButton disabled={!languages.length} onClick={next} className="w-full sm:w-auto">
            Next →
          </BigButton>
        </div>
      )}
    </Page>
  );
}
