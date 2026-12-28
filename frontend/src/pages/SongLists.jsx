import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge, CoverMosaic, EnergyBars, ErrorText, Header, Page, Pill, Title, ytThumb } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { clock, energyTier, formatMinutes, shuffle } from '../lib/options.js';
import { getLikedSongs } from '../lib/prefs.js';

function CollectionCard({ item, onQuickPlay }) {
  return (
    <article className="panel group flex flex-col overflow-hidden rounded-2xl transition-colors hover:border-lime/60">
      <Link to={`/songs/list/${encodeURIComponent(item.slug)}`} className="block flex-1">
        <div className="relative h-40 w-full overflow-hidden">
          <CoverMosaic videoIds={item.sampleVideoIds} className="size-full transition duration-300 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/35 to-transparent" />
          <div className="absolute top-3 left-3">
            <Badge tone="solid">{item.badge}</Badge>
          </div>
          <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between gap-2">
            <span className="text-xs font-semibold tracking-wider text-white/85 uppercase">
              {item.count} songs · {formatMinutes(item.highlightSeconds)}
            </span>
            <EnergyBars value={Math.round(item.avgEnergy)} compact />
          </div>
        </div>
        <div className="p-5 pb-3">
          <h3 className="display text-2xl leading-none transition-colors group-hover:text-lime md:text-3xl">{item.title}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-white/60">{item.subtitle}</p>
          {item.sampleArtists?.length > 0 && (
            <p className="mt-3 truncate text-xs text-white/45">{item.sampleArtists.join(' · ')}</p>
          )}
        </div>
      </Link>
      <div className="flex items-center justify-between gap-2 border-t border-line px-5 py-3">
        <Link to={`/songs/list/${encodeURIComponent(item.slug)}`} className="text-sm font-medium text-white/70 hover:text-white">
          Open list →
        </Link>
        <button
          type="button"
          onClick={() => onQuickPlay({ query: `collection=${encodeURIComponent(item.slug)}`, title: item.title, mood: item.mood, crowd: item.crowd, languages: item.languages })}
          className="display rounded-full bg-lime px-4 py-1 text-sm text-ink hover:brightness-95"
        >
          Play
        </button>
      </div>
    </article>
  );
}

function GenreCard({ language, genre, onQuickPlay }) {
  const path = `/songs/${encodeURIComponent(language)}/${encodeURIComponent(genre.name)}`;
  return (
    <article className="panel group flex flex-col overflow-hidden rounded-2xl transition-colors hover:border-lime/60">
      <Link to={path} className="block flex-1">
        <div className="relative h-28 w-full overflow-hidden">
          <CoverMosaic videoIds={genre.sampleVideoIds} className="size-full transition duration-300 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/40 to-transparent" />
          <div className="absolute top-3 left-3">
            <Badge tone={genre.avgEnergy >= 8.5 ? 'lime' : 'default'}>{genre.energyLabel}</Badge>
          </div>
          <span className="absolute right-3 bottom-2 text-xs font-semibold text-white/85">
            {genre.count} {genre.count === 1 ? 'song' : 'songs'}
          </span>
        </div>
        <div className="p-4 pb-3">
          <h3 className="display text-2xl leading-tight transition-colors group-hover:text-lime">
            {language} {genre.name}
          </h3>
          {genre.sampleArtists?.length > 0 && (
            <p className="mt-1 truncate text-sm text-white/55">{genre.sampleArtists.join(', ')}</p>
          )}
        </div>
      </Link>
      <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
        <span className="text-xs text-white/45">Energy {genre.avgEnergy}/10</span>
        <button
          type="button"
          onClick={() =>
            onQuickPlay({
              query: `language=${encodeURIComponent(language)}&genre=${encodeURIComponent(genre.name)}`,
              title: `${language} ${genre.name}`,
              languages: [language],
              genres: { [language]: [genre.name] },
            })
          }
          className="display rounded-full border border-lime/60 px-3.5 py-0.5 text-sm text-lime transition-colors hover:bg-lime hover:text-ink"
        >
          Play
        </button>
      </div>
    </article>
  );
}

export default function SongLists() {
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [songHits, setSongHits] = useState(null);
  const [playBusy, setPlayBusy] = useState(false);

  const [reqText, setReqText] = useState('');
  const [reqMsg, setReqMsg] = useState('');
  const [reqBusy, setReqBusy] = useState(false);
  const [liked, setLiked] = useState(() => getLikedSongs());

  useEffect(() => {
    const sync = () => setLiked(getLikedSongs());
    window.addEventListener('party-dj-likes-changed', sync);
    return () => window.removeEventListener('party-dj-likes-changed', sync);
  }, []);

  useEffect(() => {
    document.title = 'Song Lists · Party DJ';
    api('/songs/catalog')
      .then(setCatalog)
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    const q = search.trim();
    if (!q) {
      setSongHits(null);
      return undefined;
    }
    let stale = false;
    const timer = setTimeout(() => {
      api(`/songs?q=${encodeURIComponent(q)}`)
        .then((d) => !stale && setSongHits(d.songs.slice(0, 8)))
        .catch(() => !stale && setSongHits([]));
    }, 200);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [search]);

  const term = search.trim().toLowerCase();

  const filteredCollections = useMemo(() => {
    if (!catalog) return [];
    if (activeFilter !== 'all' && activeFilter !== 'curated') return [];
    if (!term) return catalog.collections;
    return catalog.collections.filter((c) =>
      `${c.title} ${c.subtitle} ${c.badge} ${c.sampleArtists.join(' ')}`.toLowerCase().includes(term)
    );
  }, [catalog, activeFilter, term]);

  const filteredLanguages = useMemo(() => {
    if (!catalog || activeFilter === 'curated') return [];
    return catalog.languages
      .filter((l) => activeFilter === 'all' || l.name === activeFilter)
      .map((l) => {
        if (!term) return l;
        const langMatch = l.name.toLowerCase().includes(term);
        const genres = l.genres.filter((g) =>
          langMatch || `${l.name} ${g.name} ${g.sampleArtists.join(' ')}`.toLowerCase().includes(term)
        );
        return { ...l, genres };
      })
      .filter((l) => l.genres.length > 0);
  }, [catalog, activeFilter, term]);

  const quickPlay = async ({ query, title, mood = 'peak', crowd = 'medium', languages = [], genres = {}, doShuffle = false, startNow = true }) => {
    if (playBusy) return;
    setPlayBusy(true);
    setError('');
    try {
      const d = await api(`/songs?${query}`);
      if (!d.songs?.length) return;
      const list = doShuffle ? shuffle(d.songs) : d.songs;
      const answers = { languages, genres, artists: [], mood, crowd, title };
      navigate('/', { state: { songs: list, answers, startNow } });
    } catch (e) {
      setError(e.message);
    } finally {
      setPlayBusy(false);
    }
  };

  const submitRequest = async (e) => {
    e.preventDefault();
    const text = reqText.trim();
    if (!text) return;
    setReqBusy(true);
    setReqMsg('');
    try {
      await api('/songs/requests', { method: 'POST', body: { text } });
      setReqText('');
      setReqMsg('Request saved.');
    } catch (err) {
      setReqMsg(err.message);
    } finally {
      setReqBusy(false);
    }
  };

  const totalLists = catalog
    ? (catalog.collections?.length ?? 0) + catalog.languages.reduce((sum, l) => sum + l.genres.length, 0)
    : 0;

  return (
    <Page>
      <Header />
      <Title
        eyebrow={
          catalog
            ? `${catalog.totalSongs} songs · ${catalog.languages.length} languages`
            : 'Song library'
        }
        sub="Browse playlists by mood, occasion, language, and genre — including Rock, Indie, R&B, Lo-Fi, Devotional, K-Pop, Latin, Afrobeats, and Other."
      >
        Song Lists
      </Title>

      {/* Action strip */}
      <div className="mb-7 flex flex-wrap items-center gap-3">
        <Link
          to="/"
          className="display rounded-xl bg-lime px-5 py-2.5 text-lg text-ink hover:brightness-95"
        >
          Build a custom set →
        </Link>
        <Pill
          disabled={!catalog || playBusy}
          onClick={() =>
            quickPlay({
              query: 'minEnergy=7',
              title: 'All Party Hits (Shuffled)',
              mood: 'peak',
              crowd: 'large',
              languages: catalog?.languages.map((l) => l.name) ?? [],
              doShuffle: true,
              startNow: true,
            })
          }
        >
          {playBusy ? 'Loading...' : 'Shuffle all hits'}
        </Pill>
        {catalog && (
          <span className="ml-auto hidden text-sm text-white/45 md:inline">
            {totalLists} lists
          </span>
        )}
      </div>

      {/* Search + filter rail */}
      <div className="mb-8 space-y-3.5">
        <div className="relative max-w-xl">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search songs, artists, languages, or genres..."
            aria-label="Search song lists and songs"
            className="w-full rounded-xl border border-line bg-panel px-4 py-3 pr-10 text-base text-white outline-none placeholder:text-white/35 focus:border-lime"
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearch('')}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full px-2 py-1 text-white/60 hover:text-white"
            >
              ✕
            </button>
          )}
        </div>

        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          <Pill active={activeFilter === 'all'} onClick={() => setActiveFilter('all')}>
            All lists
          </Pill>
          <Pill active={activeFilter === 'curated'} onClick={() => setActiveFilter('curated')}>
            Curated
          </Pill>
          {catalog?.languages.map((l) => (
            <Pill key={l.name} active={activeFilter === l.name} onClick={() => setActiveFilter(l.name)}>
              {l.name} <span className="ml-1 opacity-60">{l.count}</span>
            </Pill>
          ))}
        </div>
      </div>

      <ErrorText>{error}</ErrorText>
      {!catalog && !error && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="panel h-60 animate-pulse rounded-2xl" />
          ))}
        </div>
      )}

      {/* Live song matches */}
      {term && songHits?.length > 0 && (
        <section className="panel mb-10 rounded-2xl border-lime/40 p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="display text-2xl text-lime">Matching songs</h2>
            <span className="text-sm text-white/50">Top {songHits.length}</span>
          </div>
          <ul className="divide-y divide-line">
            {songHits.map((s) => (
              <li key={s._id} className="flex items-center gap-3 py-2.5">
                <img
                  src={ytThumb(s.videoId)}
                  alt=""
                  className="h-12 w-20 shrink-0 rounded-lg bg-ink object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="display truncate text-xl">{s.title}</p>
                  <p className="truncate text-sm text-white/60">
                    {s.artists.join(', ')} · {s.language} · {s.genres.join(', ')} · {clock(s.cueIn)}–{clock(s.cueOut)}
                  </p>
                </div>
                <span className="hidden sm:block">
                  <Badge tone={s.energy >= 9 ? 'lime' : 'default'}>{energyTier(s.energy)}</Badge>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    navigate('/', {
                      state: {
                        songs: [s],
                        answers: { languages: [s.language], genres: {}, artists: [], mood: 'peak', crowd: 'medium', title: s.title },
                        startNow: true,
                      },
                    })
                  }
                  className="display shrink-0 rounded-full bg-lime px-4 py-1 text-sm text-ink hover:brightness-95"
                >
                  Play
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Liked Songs banner */}
      {liked.length > 0 && activeFilter === 'all' && !term && (
        <section className="panel mb-10 flex flex-col gap-5 rounded-2xl border-lime/40 p-5 sm:flex-row sm:items-center md:p-6">
          <CoverMosaic videoIds={liked.slice(0, 4).map((s) => s.videoId)} className="h-28 w-full shrink-0 rounded-xl sm:size-24" />
          <div className="min-w-0 flex-1">
            <Badge tone="lime" className="mb-1.5">Favorites</Badge>
            <h2 className="display text-3xl leading-none">Liked Songs</h2>
            <p className="mt-1 text-sm text-white/60">
              {liked.length} saved {liked.length === 1 ? 'track' : 'tracks'}.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Pill
              active
              onClick={() =>
                navigate('/', {
                  state: {
                    songs: liked,
                    answers: { languages: [], genres: {}, artists: [], mood: 'peak', crowd: 'medium', title: 'Liked Songs' },
                    startNow: true,
                  },
                })
              }
            >
              Play liked
            </Pill>
            <Pill
              onClick={() =>
                navigate('/', {
                  state: {
                    songs: shuffle(liked),
                    answers: { languages: [], genres: {}, artists: [], mood: 'peak', crowd: 'medium', title: 'Liked Songs (Shuffled)' },
                    startNow: true,
                  },
                })
              }
            >
              Shuffle
            </Pill>
          </div>
        </section>
      )}

      {/* Curated collections */}
      {filteredCollections.length > 0 && (
        <section className="mb-14">
          <div className="mb-4">
            <h2 className="display text-3xl">Curated Collections</h2>
            <p className="text-sm text-white/55">Ready-made playlists for parties, weddings, chill nights, rock, global hits, and wildcards.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCollections.map((item) => (
              <CollectionCard key={item.slug} item={item} onQuickPlay={quickPlay} />
            ))}
          </div>
        </section>
      )}

      {/* Language & genre sections */}
      {filteredLanguages.map((lang) => (
        <section key={lang.name} className="mb-12">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-3">
              <h2 className="display text-3xl">{lang.name}</h2>
              <span className="text-sm text-white/50">{lang.count} songs</span>
            </div>
            <Link
              to={`/songs/${encodeURIComponent(lang.name)}`}
              className="text-sm font-semibold text-lime hover:underline"
            >
              All {lang.name} songs →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lang.genres.map((genre) => (
              <GenreCard
                key={lang.name + genre.name}
                language={lang.name}
                genre={genre}
                onQuickPlay={quickPlay}
              />
            ))}
          </div>
        </section>
      ))}

      {catalog && !filteredCollections.length && !filteredLanguages.length && !songHits?.length && (
        <div className="panel my-12 rounded-2xl p-8 text-center">
          <p className="display text-3xl">No matching lists</p>
          <p className="mt-2 text-white/60">Try another keyword or reset filters.</p>
          <Pill className="mt-5" onClick={() => { setSearch(''); setActiveFilter('all'); }}>
            Reset filters
          </Pill>
        </div>
      )}

      {/* Request a song */}
      <section className="panel mt-14 rounded-2xl p-6 md:p-7">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <Badge tone="lime" className="mb-2">Missing a track?</Badge>
            <h2 className="display text-3xl">Request a song</h2>
            <p className="mt-1 text-sm text-white/60">
              Send a song name below, or{' '}
              <Link to="/add" className="text-lime underline">add a YouTube link</Link> directly.
            </p>
          </div>
          <form onSubmit={submitRequest} className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row">
            <input
              value={reqText}
              maxLength={200}
              onChange={(e) => setReqText(e.target.value)}
              placeholder="e.g. Tauba Tauba - Karan Aujla"
              aria-label="Song request"
              className="flex-1 rounded-xl border border-line bg-ink px-4 py-2.5 text-base outline-none placeholder:text-white/35 focus:border-lime"
            />
            <button
              type="submit"
              disabled={reqBusy || !reqText.trim()}
              className="display rounded-xl bg-lime px-5 py-2.5 text-lg text-ink hover:brightness-95 disabled:opacity-40"
            >
              {reqBusy ? 'Sending...' : 'Request'}
            </button>
          </form>
        </div>
        {reqMsg && <p role="status" className="mt-3 text-sm text-lime">{reqMsg}</p>}
      </section>
    </Page>
  );
}
