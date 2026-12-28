import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCatalog, getCollection, summarizeSongs } from '../src/services/collections.js';

const sampleSongs = [
  { videoId: 'aaaaaaaaaaa', title: 'Kala Chashma', artists: ['Badshah', 'Neha Kakkar'], language: 'Hindi', genres: ['Dance', 'Wedding'], energy: 9, cueIn: 45, cueOut: 125 },
  { videoId: 'bbbbbbbbbbb', title: 'Tum Hi Ho', artists: ['Arijit Singh'], language: 'Hindi', genres: ['Romantic'], energy: 3, cueIn: 50, cueOut: 140 },
  { videoId: 'ccccccccccc', title: 'Brown Munde', artists: ['AP Dhillon'], language: 'Punjabi', genres: ['Party', 'Gym'], energy: 8, cueIn: 35, cueOut: 115 },
  { videoId: 'ddddddddddd', title: 'Chogada', artists: ['Darshan Raval'], language: 'Gujarati', genres: ['Garba', 'Wedding'], energy: 9, cueIn: 35, cueOut: 115 },
];

test('summarizeSongs calculates counts, energy label, and highlight duration', () => {
  const summary = summarizeSongs(sampleSongs);
  assert.equal(summary.count, 4);
  assert.equal(summary.avgEnergy, 7.3);
  assert.equal(summary.energyLabel, 'Peak');
  assert.equal(summary.highlightSeconds, 80 + 90 + 80 + 80);
  assert.equal(summary.sampleVideoIds.length, 4);
  assert.deepEqual(summary.languages, ['Hindi', 'Punjabi', 'Gujarati']);
});

test('buildCatalog produces totals, languages with genres, and curated collections', () => {
  const catalog = buildCatalog(sampleSongs);
  assert.equal(catalog.totalSongs, 4);
  assert.equal(catalog.languages.length, 3);
  assert.equal(catalog.languages[0].name, 'Hindi');
  assert.equal(catalog.languages[0].genres.length, 3);
  assert.ok(catalog.collections.some((c) => c.slug === 'wedding-sangeet' && c.count === 2));
  assert.ok(catalog.collections.some((c) => c.slug === 'all-bangers' && c.count === 2));
  assert.ok(catalog.collections.some((c) => c.slug === 'late-night' && c.count === 1));
  assert.ok(catalog.collections.some((c) => c.slug === 'gym-workout' && c.count === 1));
});

test('getCollection resolves valid slug and returns null otherwise', () => {
  assert.equal(getCollection('wedding-sangeet')?.title, 'Wedding & Sangeet');
  assert.equal(getCollection('rock-indie')?.title, 'Rock & Indie');
  assert.equal(getCollection('other-picks')?.title, 'Other & Wildcards');
  assert.equal(getCollection('does-not-exist'), null);
});
