import { Router } from 'express';
import mongoose from 'mongoose';
import Song from '../models/Song.js';
import SongRequest from '../models/SongRequest.js';
import { requireUser } from '../middleware/auth.js';
import { lookupVideo, parseVideoId } from '../services/youtube.js';
import { median } from '../services/setBuilder.js';

const router = Router();

/** Shared songs plus the signed-in user's own songs. */
export const visibleTo = (userId) => ({ addedBy: { $in: userId ? [null, userId] : [null] } });

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Languages, genres and artists with song counts. */
router.get('/catalog', async (req, res) => {
  const songs = await Song.find(visibleTo(req.userId)).select('language genres artists').lean();
  const languages = new Map();
  const artists = new Map();
  for (const song of songs) {
    const lang = languages.get(song.language) ?? { name: song.language, count: 0, genres: {} };
    lang.count += 1;
    for (const g of song.genres) lang.genres[g] = (lang.genres[g] ?? 0) + 1;
    languages.set(song.language, lang);
    for (const name of song.artists) {
      const artist = artists.get(name) ?? { name, count: 0, languages: [] };
      artist.count += 1;
      if (!artist.languages.includes(song.language)) artist.languages.push(song.language);
      artists.set(name, artist);
    }
  }
  const byCount = (a, b) => b.count - a.count || a.name.localeCompare(b.name);
  res.json({
    languages: [...languages.values()].sort(byCount).map((l) => ({
      ...l,
      genres: Object.entries(l.genres).map(([name, count]) => ({ name, count })).sort(byCount),
    })),
    artists: [...artists.values()].sort(byCount),
  });
});

router.get('/', async (req, res) => {
  const filter = visibleTo(req.userId);
  const { q, language, genre } = req.query;
  if (typeof language === 'string') filter.language = language;
  if (typeof genre === 'string') filter.genres = genre;
  if (typeof q === 'string' && q.trim()) {
    const rx = new RegExp(escapeRegex(q.trim().slice(0, 60)), 'i');
    filter.$or = [{ title: rx }, { artists: rx }];
  }
  res.json({ songs: await Song.find(filter).sort({ energy: -1, title: 1 }).limit(200).lean() });
});

/** Add a song to your own library from a YouTube link. */
router.post('/', requireUser, async (req, res) => {
  const body = req.body ?? {};
  const videoId = parseVideoId(body.url);
  if (!videoId) return res.status(400).json({ error: 'Paste a valid YouTube link.' });
  if (await Song.exists({ videoId, ...visibleTo(req.userId) })) {
    return res.status(409).json({ error: 'That song is already in your library.' });
  }
  let video;
  try {
    video = await lookupVideo(videoId);
  } catch {
    return res.status(502).json({ error: 'YouTube did not answer. Try again.' });
  }
  if (!video) return res.status(400).json({ error: 'That video is missing or blocks outside players.' });

  const cueIn = Math.max(0, Number(body.cueIn ?? 30) || 0);
  const song = await Song.create({
    videoId,
    title: String(body.title || video.title).trim().slice(0, 120),
    artists: String(body.artists || video.channel).split(',').map((a) => a.trim()).filter(Boolean).slice(0, 6),
    language: String(body.language || 'Other').trim().slice(0, 40),
    genres: [String(body.genre || 'Party').trim().slice(0, 40)],
    energy: Math.min(10, Math.max(1, Math.round(Number(body.energy) || 7))),
    cueIn,
    cueOut: cueIn + 75,
    addedBy: req.userId,
  });
  res.status(201).json({ song });
});

/** Learn a better start point. Needs three hosts' drags before it changes. */
router.post('/:id/cue', async (req, res) => {
  const cueIn = Number(req.body?.cueIn);
  if (!mongoose.isValidObjectId(req.params.id) || !Number.isFinite(cueIn) || cueIn < 0 || cueIn > 3600) {
    return res.status(400).json({ error: 'Invalid start point.' });
  }
  const song = await Song.findOneAndUpdate(
    { _id: req.params.id, ...visibleTo(req.userId) },
    { $push: { cueSamples: { $each: [Math.round(cueIn)], $slice: -25 } } },
    { returnDocument: 'after' }
  ).select('+cueSamples');
  if (!song) return res.status(404).json({ error: 'Song not found.' });
  if (song.cueSamples.length >= 3) {
    const length = song.cueOut - song.cueIn;
    song.cueIn = Math.round(median(song.cueSamples));
    song.cueOut = song.cueIn + length;
    await song.save();
  }
  res.json({ cueIn: song.cueIn, cueOut: song.cueOut });
});

router.post('/requests', async (req, res) => {
  const text = String(req.body?.text ?? '').trim();
  if (!text || text.length > 200) return res.status(400).json({ error: 'Enter a song name.' });
  await SongRequest.create({ text });
  res.status(201).json({ ok: true });
});

export default router;
