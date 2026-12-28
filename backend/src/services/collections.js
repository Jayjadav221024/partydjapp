/** Curated collections derived dynamically from the song library. */
export const COLLECTIONS = [
  {
    slug: 'all-bangers',
    title: 'All-Out Bangers',
    subtitle: 'Peak-energy anthems that start straight at the drop.',
    badge: 'Peak Energy',
    mood: 'bangers',
    crowd: 'large',
    match: (s) => s.energy >= 9,
  },
  {
    slug: 'wedding-sangeet',
    title: 'Wedding & Sangeet',
    subtitle: 'Haldi, Baraat, Sangeet and Garba crowd-pleasers.',
    badge: 'Wedding',
    mood: 'peak',
    crowd: 'large',
    match: (s) => s.genres.some((g) => ['Wedding', 'Garba'].includes(g)),
  },
  {
    slug: 'dance-floor',
    title: 'Dance Floor Mix',
    subtitle: 'Non-stop Bollywood, Punjabi, Kuthu, Mass and club hits.',
    badge: 'Popular',
    mood: 'peak',
    crowd: 'medium',
    match: (s) =>
      s.energy >= 7 &&
      s.genres.some((g) => ['Dance', 'Party', 'EDM', 'Kuthu', 'Mass', 'Garba', 'Pop'].includes(g)),
  },
  {
    slug: 'warming-up',
    title: 'Warming Up',
    subtitle: 'Easy grooves for guests arriving and drinks flowing.',
    badge: 'House Party',
    mood: 'warmup',
    crowd: 'medium',
    match: (s) => s.energy >= 5 && s.energy <= 7,
  },
  {
    slug: 'late-night',
    title: 'Late Night & Romantic',
    subtitle: 'Sing-alongs, slow burners and smooth end-of-night tracks.',
    badge: 'After Hours',
    mood: 'winddown',
    crowd: 'small',
    match: (s) => s.energy <= 5,
  },
  {
    slug: 'gym-workout',
    title: 'Gym & High Tempo',
    subtitle: 'Heavy bass, hip-hop, rock, EDM and pump-up tracks.',
    badge: 'High Tempo',
    mood: 'bangers',
    crowd: 'large',
    match: (s) =>
      s.energy >= 8 && s.genres.some((g) => ['Gym', 'Hip-Hop', 'EDM', 'Mass', 'Party', 'Rock'].includes(g)),
  },
  {
    slug: 'festive-folk',
    title: 'Festive, Garba & Folk',
    subtitle: 'Diwali nights, Navratri dandiya, Lavani and regional fire.',
    badge: 'Festive',
    mood: 'peak',
    crowd: 'large',
    match: (s) => s.genres.some((g) => ['Garba', 'Lavani', 'Folk', 'Kuthu', 'Mass'].includes(g)),
  },
  {
    slug: 'desi-hip-hop',
    title: 'Desi Hip-Hop',
    subtitle: 'Street beats, rap anthems, and bass-heavy club tracks.',
    badge: 'Desi Hip-Hop',
    mood: 'peak',
    crowd: 'large',
    match: (s) => s.genres.some((g) => g === 'Desi Hip-Hop'),
  },
  {
    slug: 'sufi-soulful',
    title: 'Sufi & Soulful',
    subtitle: 'Late-night sing-alongs, qawwali vibes and mellow grooves.',
    badge: 'Sufi',
    mood: 'winddown',
    crowd: 'small',
    match: (s) => s.genres.some((g) => ['Sufi', 'Sad'].includes(g)),
  },
  {
    slug: 'retro-classics',
    title: 'Retro Classics',
    subtitle: 'Timeless 60s–90s dance floor and sing-along classics.',
    badge: 'Retro',
    mood: 'peak',
    crowd: 'medium',
    match: (s) => s.genres.some((g) => g === 'Retro'),
  },
  {
    slug: 'rock-indie',
    title: 'Rock & Indie',
    subtitle: 'Guitar anthems, live-band favorites and indie sing-alongs.',
    badge: 'Rock & Indie',
    mood: 'peak',
    crowd: 'medium',
    match: (s) => s.genres.some((g) => ['Rock', 'Indie'].includes(g)),
  },
  {
    slug: 'chill-lofi',
    title: 'Chill, R&B & Lo-Fi',
    subtitle: 'Laid-back grooves, smooth vocals and acoustic late-night vibes.',
    badge: 'Lo-Fi & R&B',
    mood: 'winddown',
    crowd: 'small',
    match: (s) => s.genres.some((g) => ['Lo-Fi', 'R&B'].includes(g)),
  },
  {
    slug: 'global-vibes',
    title: 'Global Vibes',
    subtitle: 'K-Pop, Latin reggaeton, Afrobeats and international floor fillers.',
    badge: 'Global',
    mood: 'peak',
    crowd: 'large',
    match: (s) => s.genres.some((g) => ['K-Pop', 'Latin', 'Afrobeats'].includes(g)),
  },
  {
    slug: 'devotional',
    title: 'Devotional & Festive',
    subtitle: 'Aartis, bhajans and spiritual tracks for festive gatherings.',
    badge: 'Devotional',
    mood: 'warmup',
    crowd: 'medium',
    match: (s) => s.genres.some((g) => g === 'Devotional'),
  },
  {
    slug: 'other-picks',
    title: 'Other & Wildcards',
    subtitle: 'Instrumentals, throwbacks, viral crossover hits and miscellaneous picks.',
    badge: 'Other',
    mood: 'peak',
    crowd: 'medium',
    match: (s) => s.genres.some((g) => ['Other', 'Instrumental'].includes(g)) || s.language === 'Other',
  },
];

export const getCollection = (slug) => COLLECTIONS.find((c) => c.slug === slug) ?? null;

export const energyLabel = (avg) => {
  if (avg >= 8.5) return 'Only Bangers';
  if (avg >= 6) return 'Peak';
  return 'Warming Up';
};

export function summarizeSongs(list) {
  const count = list.length;
  const avgEnergy = count
    ? Math.round((list.reduce((sum, s) => sum + (s.energy || 0), 0) / count) * 10) / 10
    : 0;
  const artistCounts = new Map();
  for (const s of list) {
    for (const a of s.artists) artistCounts.set(a, (artistCounts.get(a) ?? 0) + 1);
  }
  const sampleArtists = [...artistCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 3)
    .map(([name]) => name);
  const sampleVideoIds = [...list]
    .sort((a, b) => b.energy - a.energy || a.title.localeCompare(b.title))
    .slice(0, 4)
    .map((s) => s.videoId);
  const languages = [...new Set(list.map((s) => s.language))];
  const highlightSeconds = list.reduce(
    (sum, s) => sum + Math.max(0, (s.cueOut ?? 105) - (s.cueIn ?? 30)),
    0
  );
  return { count, avgEnergy, energyLabel: energyLabel(avgEnergy), sampleArtists, sampleVideoIds, languages, highlightSeconds };
}

export function buildCatalog(songs) {
  const langMap = new Map();
  const artistMap = new Map();

  for (const song of songs) {
    const lang = langMap.get(song.language) ?? { name: song.language, songs: [], genres: new Map() };
    lang.songs.push(song);
    for (const g of song.genres) {
      const bucket = lang.genres.get(g) ?? [];
      bucket.push(song);
      lang.genres.set(g, bucket);
    }
    langMap.set(song.language, lang);

    for (const name of song.artists) {
      const artist = artistMap.get(name) ?? { name, count: 0, languages: [] };
      artist.count += 1;
      if (!artist.languages.includes(song.language)) artist.languages.push(song.language);
      artistMap.set(name, artist);
    }
  }

  const byCount = (a, b) => b.count - a.count || a.name.localeCompare(b.name);

  const languages = [...langMap.values()]
    .map((l) => {
      const stats = summarizeSongs(l.songs);
      return {
        name: l.name,
        count: stats.count,
        avgEnergy: stats.avgEnergy,
        energyLabel: stats.energyLabel,
        sampleArtists: stats.sampleArtists,
        sampleVideoIds: stats.sampleVideoIds,
        highlightSeconds: stats.highlightSeconds,
        genres: [...l.genres.entries()]
          .map(([name, genreSongs]) => ({ name, ...summarizeSongs(genreSongs) }))
          .sort(byCount),
      };
    })
    .sort(byCount);

  const collections = COLLECTIONS.map((c) => {
    const matched = songs.filter(c.match);
    return {
      slug: c.slug,
      title: c.title,
      subtitle: c.subtitle,
      badge: c.badge,
      mood: c.mood,
      crowd: c.crowd,
      ...summarizeSongs(matched),
    };
  }).filter((c) => c.count > 0);

  return {
    totalSongs: songs.length,
    languages,
    collections,
    artists: [...artistMap.values()].sort(byCount),
  };
}
