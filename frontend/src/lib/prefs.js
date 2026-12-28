const LIKES_KEY = 'party-dj-likes';
const RECENT_KEY = 'party-dj-recent';

export function getLikedSongs() {
  try {
    const list = JSON.parse(localStorage.getItem(LIKES_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function isLiked(songId) {
  return getLikedSongs().some((s) => s._id === songId);
}

export function toggleLiked(song) {
  if (!song?._id) return false;
  const list = getLikedSongs();
  const exists = list.some((s) => s._id === song._id);
  const next = exists ? list.filter((s) => s._id !== song._id) : [song, ...list].slice(0, 200);
  try {
    localStorage.setItem(LIKES_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event('party-dj-likes-changed'));
  return !exists;
}

export function getRecentSets() {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function pushRecentSet({ title, answers, songs }) {
  if (!songs?.length) return;
  const entry = {
    id: `${title}-${Date.now()}`,
    title: title || 'Party Set',
    answers,
    songs: songs.slice(0, 40),
    count: songs.length,
    at: Date.now(),
  };
  const rest = getRecentSets().filter((x) => x.title !== entry.title);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([entry, ...rest].slice(0, 6)));
  } catch {
    // ignore
  }
}
