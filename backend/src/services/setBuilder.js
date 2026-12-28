/** Energy each mood aims for, from the first to the last song of a set. */
export const MOODS = {
  bangers: { min: 8, max: 10, from: 9, to: 9 },
  warmup: { min: 3, max: 8, from: 4, to: 7 },
  peak: { min: 6, max: 10, from: 7, to: 9 },
  winddown: { min: 1, max: 6, from: 6, to: 2 },
};

/** Smaller rooms play softer, bigger rooms play harder. */
export const CROWDS = { small: -1, medium: 0, large: 1 };

/** Wedding functions: a target energy plus genres that fit the event. */
export const FUNCTIONS = {
  haldi: { mood: 'warmup', crowd: 'medium', prefer: ['Wedding', 'Romantic', 'Dance'] },
  mehndi: { mood: 'warmup', crowd: 'small', prefer: ['Romantic', 'Wedding'] },
  sangeet: { mood: 'peak', crowd: 'medium', prefer: ['Wedding', 'Dance', 'Garba'] },
  baraat: { mood: 'bangers', crowd: 'large', prefer: ['Wedding', 'Party', 'Dance', 'Mass'] },
  reception: { mood: 'winddown', crowd: 'medium', prefer: ['Romantic', 'Melody'] },
};

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

/**
 * Pick and order songs for a set.
 * Language, genre and mood range are hard filters. Artists, crowd size and
 * preferred genres only change how likely a song is to be picked.
 */
export function buildSet(songs, options = {}, rng = Math.random) {
  const { genres = {}, artists = [], prefer = [], exclude = [], limit = 30 } = options;
  const mood = MOODS[options.mood] || MOODS.peak;
  const shift = CROWDS[options.crowd] ?? 0;
  const excluded = new Set(exclude.map(String));
  const loved = new Set(artists.map((a) => a.toLowerCase()));

  const pool = songs.filter((s) => {
    if (excluded.has(String(s._id))) return false;
    if (s.energy < mood.min || s.energy > mood.max) return false;
    const wanted = genres[s.language];
    return !wanted?.length || s.genres.some((g) => wanted.includes(g));
  });

  const total = Math.min(limit, pool.length);
  const set = [];
  while (set.length < total) {
    const progress = total > 1 ? set.length / (total - 1) : 0;
    const target = clamp(mood.from + (mood.to - mood.from) * progress + shift, 1, 10);
    const lastArtists = new Set(set.at(-1)?.artists ?? []);

    let best = 0;
    let bestScore = -Infinity;
    pool.forEach((song, i) => {
      let score = -Math.abs(song.energy - target) + rng() * 2;
      if (song.artists.some((a) => loved.has(a.toLowerCase()))) score += 4;
      if (song.genres.some((g) => prefer.includes(g))) score += 2;
      if (song.artists.some((a) => lastArtists.has(a))) score -= 5;
      if (score > bestScore) [best, bestScore] = [i, score];
    });
    set.push(...pool.splice(best, 1));
  }
  return orderByEnergy(set, mood.to - mood.from);
}

/** Follow the mood's energy curve, then split up songs by the same artist. */
function orderByEnergy(set, direction) {
  const ordered = direction
    ? [...set].sort((a, b) => Math.sign(direction) * (a.energy - b.energy))
    : [...set];
  const shares = (a, b) => a.artists.some((x) => b.artists.includes(x));
  for (let i = 1; i < ordered.length; i += 1) {
    if (!shares(ordered[i - 1], ordered[i])) continue;
    const swap = ordered.findIndex(
      (s, j) =>
        j > i && !shares(ordered[i - 1], s) && Math.abs(s.energy - ordered[i].energy) <= 1
    );
    if (swap > 0) [ordered[i], ordered[swap]] = [ordered[swap], ordered[i]];
  }
  return ordered;
}

export function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}
