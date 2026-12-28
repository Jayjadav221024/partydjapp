import { Router } from 'express';
import mongoose from 'mongoose';
import Song from '../models/Song.js';
import SongRequest from '../models/SongRequest.js';
import { requireUser } from '../middleware/auth.js';
import { lookupVideo, parseVideoId } from '../services/youtube.js';
import { median } from '../services/setBuilder.js';
import { buildCatalog, getCollection } from '../services/collections.js';

const router = Router();

/** Shared songs plus the signed-in user's own songs. */
export const visibleTo = (userId) => ({ addedBy: { $in: userId ? [null, userId] : [null] } });

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORTS = {
  energy_desc: { energy: -1, title: 1 },
  energy_asc: { energy: 1, title: 1 },
  title_asc: { title: 1 },
  newest: { createdAt: -1, title: 1 },
};

/** Languages, genres, curated collections and artists with song counts. */
router.get('/catalog', async (req, res) => {
  const songs = await Song.find(visibleTo(req.userId))
    .select('videoId title language genres artists energy cueIn cueOut')
    .lean();
  res.json(buildCatalog(songs));
});

router.get('/', async (req, res) => {
  const filter = visibleTo(req.userId);
  const { q, language, genre, artist, minEnergy, maxEnergy, collection, sort } = req.query;
  if (typeof language === 'string' && language.trim()) filter.language = language;
  if (typeof genre === 'string' && genre.trim()) filter.genres = genre;
  if (typeof artist === 'string' && artist.trim()) filter.artists = artist;

  const minE = minEnergy !== '' && minEnergy != null ? Number(minEnergy) : NaN;
  const maxE = maxEnergy !== '' && maxEnergy != null ? Number(maxEnergy) : NaN;
  if (Number.isFinite(minE) || Number.isFinite(maxE)) {
    filter.energy = {};
    if (Number.isFinite(minE)) filter.energy.$gte = Math.max(1, Math.min(10, minE));
    if (Number.isFinite(maxE)) filter.energy.$lte = Math.max(1, Math.min(10, maxE));
  }

  if (typeof q === 'string' && q.trim()) {
    const rx = new RegExp(escapeRegex(q.trim().slice(0, 60)), 'i');
    filter.$or = [{ title: rx }, { artists: rx }, { language: rx }, { genres: rx }];
  }

  const sortOrder = SORTS[sort] ?? SORTS.energy_desc;
  let songs = await Song.find(filter).sort(sortOrder).limit(200).lean();

  if (typeof collection === 'string' && collection.trim()) {
    const found = getCollection(collection);
    if (!found) return res.status(404).json({ error: 'Collection not found.' });
    songs = songs.filter(found.match);
  }

  if (sort === 'artist_asc') {
    songs.sort(
      (a, b) =>
        (a.artists[0] ?? '').localeCompare(b.artists[0] ?? '') || a.title.localeCompare(b.title)
    );
  }

  res.json({ songs });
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
