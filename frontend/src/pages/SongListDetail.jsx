import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge, BigButton, CoverMosaic, EnergyBars, ErrorText, Header, Page, Pill, ytThumb } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { clock, ENERGY_TIERS, energyTier, formatMinutes, shuffle } from '../lib/options.js';
import { isLiked, toggleLiked } from '../lib/prefs.js';

function PreviewDialog({ song, onClose, onPlayFromHere }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);

  const src = `https://www.youtube.com/embed/${song.videoId}?start=${Math.round(song.cueIn || 0)}&autoplay=1&rel=0`;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={`Preview ${song.title}`}
      className="panel-strong m-auto w-[min(48rem,94vw)] rounded-2xl p-5 text-white backdrop:bg-black/80 md:p-6"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <Badge tone="lime" className="mb-1.5">Hook {clock(song.cueIn)}–{clock(song.cueOut)}</Badge>
          <h2 className="display truncate text-3xl">{song.title}</h2>
          <p className="truncate text-white/60">{song.artists.join(', ')}</p>
        </div>
        <button
          type="button"
          aria-label="Close preview"
          onClick={() => ref.current?.close()}
          className="size-9 shrink-0 rounded-full border border-line hover:border-lime"
        >
          ✕
        </button>
      </div>
      <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
        <iframe
          src={src}
          title={song.title}
          className="size-full border-0"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Badge>{song.language}</Badge>
          {song.genres.map((g) => <Badge key={g}>{g}</Badge>)}
          <Badge tone="amber">Energy {song.energy}/10</Badge>
        </div>
        <button
          type="button"
          onClick={() => {
            ref.current?.close();
            onPlayFromHere(song);
          }}
          className="display rounded-full bg-lime px-5 py-2 text-base text-ink hover:brightness-95"
        >
          Start set here
        </button>
      </div>
    </dialog>
  );
}

export default function SongListDetail({ mode = 'genre' }) {
  const { language, genre, slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [songs, setSongs] = useState(null);
  const [meta, setMeta] = useState(null);
  const [error, setError] = useState('');

  const [query, setQuery] = useState('');
  const [tier, setTier] = useState('all');
  const [artist, setArtist] = useState('');
  const [sort, setSort] = useState('energy_desc');
  const [preview, setPreview] = useState(null);

  const [copied, setCopied] = useState(false);
  const [saveState, setSaveState] = useState('');
  const [reqMsg, setReqMsg] = useState('');
  const [, setLikeTick] = useState(0);

  useEffect(() => {
    const sync = () => setLikeTick((n) => n + 1);
    window.addEventListener('party-dj-likes-changed', sync);
    return () => window.removeEventListener('party-dj-likes-changed', sync);
  }, []);

  useEffect(() => {
    setSongs(null);
    setError('');
    setQuery('');
    setTier('all');
    setArtist('');

    const params = new URLSearchParams();
    if (mode === 'collection' && slug) params.set('collection', slug);
    else if (mode === 'language' && language) params.set('language', language);
    else if (language && genre) {
      params.set('language', language);
      params.set('genre', genre);
    }

    Promise.all([api(`/songs?${params}`), api('/songs/catalog').catch(() => null)])
      .then(([songData, catalogData]) => {
        setSongs(songData.songs);
        if (mode === 'collection' && catalogData) {
          setMeta(catalogData.collections.find((c) => c.slug === slug) ?? null);
        } else if (mode === 'language' && catalogData) {
          const lang = catalogData.languages.find((l) => l.name === language);
          setMeta(lang ? { title: `${lang.name} Songs`, subtitle: `All ${lang.name} tracks cued to their best part.`, badge: 'Language', mood: 'peak', crowd: 'medium' } : null);
        } else {
          setMeta({ title: `${language} ${genre}`, subtitle: `${language} ${genre.toLowerCase()} tracks cued to their hook.`, badge: language, mood: 'peak', crowd: 'medium' });
        }
      })
      .catch((e) => setError(e.message));
  }, [mode, language, genre, slug]);

  const title = meta?.title ?? (mode === 'collection' ? 'Song List' : mode === 'language' ? `${language} Songs` : `${language} ${genre}`);

  useEffect(() => {
    document.title = `${title} · Party DJ`;
  }, [title]);

  const topArtists = useMemo(() => {
    if (!songs?.length) return [];
    const counts = new Map();
    for (const s of songs) for (const a of s.artists) counts.set(a, (counts.get(a) ?? 0) + 1);
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));
  }, [songs]);

  const filtered = useMemo(() => {
    if (!songs) return [];
    const tierCfg = ENERGY_TIERS.find((t) => t.id === tier) ?? ENERGY_TIERS[0];
    const q = query.trim().toLowerCase();
    const list = songs.filter((s) => {
      if (s.energy < tierCfg.min || s.energy > tierCfg.max) return false;
      if (artist && !s.artists.includes(artist)) return false;
      if (q && !`${s.title} ${s.artists.join(' ')} ${s.language} ${s.genres.join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const sorted = [...list];
    if (sort === 'energy_desc') sorted.sort((a, b) => b.energy - a.energy || a.title.localeCompare(b.title));
    else if (sort === 'energy_asc') sorted.sort((a, b) => a.energy - b.energy || a.title.localeCompare(b.title));
    else if (sort === 'title_asc') sorted.sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === 'artist_asc') sorted.sort((a, b) => (a.artists[0] ?? '').localeCompare(b.artists[0] ?? '') || a.title.localeCompare(b.title));
    return sorted;
  }, [songs, query, tier, artist, sort]);

  const avgEnergy = useMemo(() => {
    if (!filtered.length) return 0;
    return Math.round((filtered.reduce((sum, s) => sum + (s.energy || 0), 0) / filtered.length) * 10) / 10;
  }, [filtered]);

  const highlightSeconds = useMemo(
    () => filtered.reduce((sum, s) => sum + Math.max(0, (s.cueOut ?? 105) - (s.cueIn ?? 30)), 0),
    [filtered]
  );

  const coverIds = useMemo(() => (songs ?? []).slice(0, 4).map((s) => s.videoId), [songs]);

  const buildAnswers = () => ({
    languages: [...new Set((filtered.length ? filtered : songs ?? []).map((s) => s.language))],
    genres: mode === 'genre' && language && genre ? { [language]: [genre] } : {},
    artists: [],
    mood: meta?.mood ?? 'peak',
    crowd: meta?.crowd ?? 'medium',
    title,
  });

  const launch = (list, startNow = false) => {
    if (!list.length) return;
    navigate('/', { state: { songs: list, answers: buildAnswers(), startNow } });
  };

  const playFromHere = (song) => {
    const ordered = [song, ...filtered.filter((s) => s._id !== song._id)];
    launch(ordered, true);
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const saveSet = async () => {
    if (!user) return navigate('/login', { state: { from: window.location.pathname } });
    setSaveState('Saving...');
    try {
      await api('/sets', {
        method: 'POST',
        body: { name: title, answers: buildAnswers(), songs: filtered.map((s) => s._id) },
      });
      setSaveState('Saved');
    } catch (e) {
      setSaveState(e.message);
    }
  };

  const requestMissing = async () => {
    const text = query.trim();
    if (!text) return;
    try {
      await api('/songs/requests', { method: 'POST', body: { text } });
      setReqMsg('Request saved.');
    } catch (e) {
      setReqMsg(e.message);
    }
  };

  return (
    <Page>
      <Header />
      <Link to="/songs" className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-panel px-3.5 py-1.5 text-sm font-medium text-white/80 hover:border-white/35 hover:text-white">
        ← All song lists
      </Link>

      {/* List hero */}
      <section className="panel mt-5 mb-7 flex flex-col gap-6 rounded-2xl p-5 md:flex-row md:items-center md:p-6">
        <CoverMosaic videoIds={coverIds} className="h-44 w-full shrink-0 rounded-xl md:size-40" />
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap gap-2">
            {meta?.badge && <Badge tone="solid">{meta.badge}</Badge>}
            <Badge>Hook-first</Badge>
          </div>
          <h1 className="display text-4xl leading-[1.03] md:text-5xl">{title}</h1>
          {meta?.subtitle && <p className="mt-2 max-w-2xl text-sm text-white/60 md:text-base">{meta.subtitle}</p>}
          {songs && (
            <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-white/65">
              <span><strong className="text-white">{filtered.length}</strong> songs</span>
              <span>Energy <strong className="text-lime">{avgEnergy}/10</strong> ({energyTier(avgEnergy)})</span>
              <span>~<strong className="text-white">{formatMinutes(highlightSeconds)}</strong> highlights</span>
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            <Pill active disabled={!filtered.length} onClick={() => launch(filtered, true)}>
              Play now
            </Pill>
            <Pill disabled={!filtered.length} onClick={() => launch(shuffle(filtered), true)}>
              Shuffle
            </Pill>
            <Pill disabled={!filtered.length} onClick={() => launch(filtered, false)}>
              Edit queue
            </Pill>
            <Pill disabled={!filtered.length || saveState === 'Saved'} onClick={saveSet}>
              {saveState || (user ? 'Save set' : 'Sign in to save')}
            </Pill>
            <Pill onClick={share}>{copied ? 'Link copied' : 'Share'}</Pill>
          </div>
        </div>
      </section>

      <ErrorText>{error}</ErrorText>

      {/* Filters & sort */}
      {songs && songs.length > 0 && (
        <section className="mb-6 space-y-3.5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setReqMsg(''); }}
              placeholder="Filter songs or artists..."
              aria-label="Filter songs in this list"
              className="flex-1 rounded-xl border border-line bg-panel px-4 py-2.5 text-base text-white outline-none placeholder:text-white/35 focus:border-lime"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort songs"
              className="rounded-xl border border-line bg-panel px-4 py-2.5 text-sm text-white outline-none focus:border-lime"
            >
              <option value="energy_desc">Energy: High → Low</option>
              <option value="energy_asc">Energy: Low → High</option>
              <option value="title_asc">Title: A → Z</option>
              <option value="artist_asc">Artist: A → Z</option>
            </select>
          </div>

          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {ENERGY_TIERS.map((t) => (
              <Pill key={t.id} active={tier === t.id} onClick={() => setTier(t.id)}>
                {t.name}
              </Pill>
            ))}
          </div>

          {topArtists.length > 1 && (
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
              <span className="shrink-0 text-xs font-semibold tracking-wider text-white/45 uppercase">Artists</span>
              {artist && (
                <button
                  type="button"
                  onClick={() => setArtist('')}
                  className="shrink-0 rounded-full border border-lime bg-lime/10 px-3 py-1 text-xs font-medium text-lime"
                >
                  {artist} ✕
                </button>
              )}
              {topArtists.filter((a) => a.name !== artist).map((a) => (
                <button
                  key={a.name}
                  type="button"
                  onClick={() => setArtist(a.name)}
                  className="shrink-0 rounded-full border border-line bg-panel px-3 py-1 text-xs text-white/75 hover:border-white/40 hover:text-white"
                >
                  {a.name} ({a.count})
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {!songs && !error && (
        <div className="space-y-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="panel h-20 animate-pulse rounded-xl" />
          ))}
        </div>
      )}

      <ol className="panel divide-y divide-line overflow-hidden rounded-2xl">
        {filtered.map((s, i) => {
          const hookLen = Math.max(0, (s.cueOut ?? 105) - (s.cueIn ?? 30));
          return (
            <li key={s._id} className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-panel-hi md:gap-4 md:px-5">
              <span className="hidden w-7 text-center text-sm font-semibold tabular-nums text-white/40 sm:block">{i + 1}</span>
              <button
                type="button"
                onClick={() => setPreview(s)}
                aria-label={`Preview ${s.title}`}
                className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-ink"
              >
                <img src={ytThumb(s.videoId)} alt="" loading="lazy" className="size-full object-cover" />
                <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-xs font-bold text-white opacity-0 transition group-hover:opacity-100">
                  Preview
                </span>
              </button>
              <div className="min-w-0 flex-1">
                <p className="display truncate text-xl leading-tight md:text-2xl">{s.title}</p>
                <p className="truncate text-sm text-white/60">{s.artists.join(', ')}</p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-white/45">
                  <span>{s.language}</span>
                  <span>·</span>
                  <span>{s.genres.join(', ')}</span>
                  <span>·</span>
                  <span>{clock(s.cueIn)}–{clock(s.cueOut)} ({clock(hookLen)})</span>
                </div>
              </div>
              <div className="hidden items-center gap-2 md:flex">
                <EnergyBars value={s.energy} compact />
                <span className="w-6 text-right text-sm font-semibold tabular-nums text-lime">{s.energy}</span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleLiked(s)}
                  aria-pressed={isLiked(s._id)}
                  aria-label={isLiked(s._id) ? `Unlike ${s.title}` : `Like ${s.title}`}
                  className={`flex size-8 items-center justify-center rounded-full border text-sm transition-colors ${
                    isLiked(s._id)
                      ? 'border-lime bg-lime text-ink'
                      : 'border-line text-white/65 hover:border-lime hover:text-lime'
                  }`}
                >
                  {isLiked(s._id) ? '♥' : '♡'}
                </button>
                <button
                  type="button"
                  onClick={() => setPreview(s)}
                  className="hidden rounded-full border border-line px-3 py-1 text-xs font-medium text-white/80 hover:border-white/40 sm:inline-flex"
                >
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => playFromHere(s)}
                  aria-label={`Play from ${s.title}`}
                  className="display rounded-full bg-lime px-4 py-1 text-sm text-ink hover:brightness-95"
                >
                  Play
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      {songs && filtered.length === 0 && (
        <div className="panel my-10 rounded-2xl p-8 text-center">
          <p className="display text-3xl">No songs match these filters</p>
          <p className="mt-2 text-white/60">
            {query.trim() ? `Can't find "${query.trim()}"?` : 'Try switching back to All energy.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Pill onClick={() => { setQuery(''); setTier('all'); setArtist(''); }}>Reset filters</Pill>
            {query.trim() && (
              <Pill active onClick={requestMissing}>Request "{query.trim()}"</Pill>
            )}
          </div>
          {reqMsg && <p role="status" className="mt-3 text-sm text-lime">{reqMsg}</p>}
        </div>
      )}

      {/* Sticky bottom bar */}
      {filtered.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-ink/95 px-4 py-4 md:px-8">
          <div className="mx-auto flex max-w-6xl gap-3">
            <BigButton onClick={() => launch(filtered, false)} className="flex-1">
              Play this list ({filtered.length})
            </BigButton>
            <BigButton ghost onClick={() => launch(shuffle(filtered), true)} className="px-5 sm:px-8">
              Shuffle
            </BigButton>
          </div>
        </div>
      )}

      {preview && (
        <PreviewDialog
          song={preview}
          onClose={() => setPreview(null)}
          onPlayFromHere={playFromHere}
        />
      )}
    </Page>
  );
}
