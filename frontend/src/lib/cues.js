// Start points this host dragged to. They win over the shared ones.
const KEY = 'party-dj-cues';

const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
};

export function rememberCue(songId, cueIn) {
  localStorage.setItem(KEY, JSON.stringify({ ...read(), [songId]: cueIn }));
}

export function withMyCues(songs) {
  const mine = read();
  return songs.map((s) =>
    Number.isFinite(mine[s._id])
      ? { ...s, cueIn: mine[s._id], cueOut: mine[s._id] + (s.cueOut - s.cueIn) }
      : s
  );
}
