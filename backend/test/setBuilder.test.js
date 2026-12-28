import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSet, median } from '../src/services/setBuilder.js';
import { parseVideoId } from '../src/services/youtube.js';

const songs = Array.from({ length: 40 }, (_, i) => ({
  _id: `s${i}`,
  artists: [`A${i % 8}`],
  language: i % 2 ? 'Hindi' : 'Punjabi',
  genres: [i % 4 < 2 ? 'Dance' : 'Romantic'],
  energy: (i % 10) + 1,
}));

test('bangers only returns high energy songs', () => {
  const set = buildSet(songs, { mood: 'bangers', crowd: 'medium' });
  assert.ok(set.length && set.every((s) => s.energy >= 8));
});

test('genre filter only applies to its own language', () => {
  const set = buildSet(songs, { mood: 'peak', genres: { Hindi: ['Dance'] } });
  assert.ok(set.filter((s) => s.language === 'Hindi').every((s) => s.genres.includes('Dance')));
  assert.ok(set.some((s) => s.language === 'Punjabi' && s.genres.includes('Romantic')));
});

test('no repeats, and excluded songs stay out', () => {
  const set = buildSet(songs, { mood: 'peak', exclude: ['s9'], limit: 15 });
  assert.equal(new Set(set.map((s) => s._id)).size, set.length);
  assert.ok(!set.some((s) => s._id === 's9'));
});

test('winding down gets calmer', () => {
  const set = buildSet(songs, { mood: 'winddown' }, () => 0.5);
  assert.ok(set[0].energy > set.at(-1).energy);
});

test('chosen artists come first', () => {
  const set = buildSet(songs, { mood: 'peak', artists: ['a7'], limit: 1 }, () => 0);
  assert.deepEqual(set[0].artists, ['A7']);
});

test('median', () => {
  assert.equal(median([50, 10, 30]), 30);
  assert.equal(median([10, 20]), 15);
});

test('reads YouTube links and rejects others', () => {
  for (const url of [
    'https://www.youtube.com/watch?v=k4yXQkG2s1E&t=3',
    'https://youtu.be/k4yXQkG2s1E?si=x',
    'https://music.youtube.com/watch?v=k4yXQkG2s1E',
    'https://youtube.com/shorts/k4yXQkG2s1E',
  ]) assert.equal(parseVideoId(url), 'k4yXQkG2s1E');
  assert.equal(parseVideoId('https://evil.com/watch?v=k4yXQkG2s1E'), null);
  assert.equal(parseVideoId('hello'), null);
});
