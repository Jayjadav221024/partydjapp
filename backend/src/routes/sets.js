import { Router } from 'express';
import mongoose from 'mongoose';
import Song from '../models/Song.js';
import SavedSet from '../models/SavedSet.js';
import { requireUser } from '../middleware/auth.js';
import { buildSet, CROWDS, FUNCTIONS, MOODS } from '../services/setBuilder.js';
import { visibleTo } from './songs.js';

const router = Router();
const strings = (v, max = 50) =>
  Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, max) : [];

/** Build a set from the wizard answers. Send `exclude` to get the next batch. */
router.post('/generate', async (req, res) => {
  const body = req.body ?? {};
  const languages = strings(body.languages);
  if (!languages.length) return res.status(400).json({ error: 'Pick at least one language.' });

  const fn = Object.hasOwn(FUNCTIONS, body.function ?? '') ? FUNCTIONS[body.function] : null;
  const mood = fn?.mood ?? body.mood;
  const crowd = fn?.crowd ?? body.crowd;
  if (!Object.hasOwn(MOODS, mood ?? '') || !Object.hasOwn(CROWDS, crowd ?? '')) {
    return res.status(400).json({ error: 'Pick a mood and a crowd size.' });
  }
  const genres = {};
  for (const lang of languages) genres[lang] = strings(body.genres?.[lang]);

  const pool = await Song.find({ ...visibleTo(req.userId), language: { $in: languages } }).lean();
  const songs = buildSet(pool, {
    mood,
    crowd,
    genres,
    prefer: fn?.prefer,
    artists: strings(body.artists),
    exclude: strings(body.exclude, 1000),
    limit: 30,
  });
  res.json({ songs });
});

router.use(requireUser);

router.get('/', async (req, res) => {
  const sets = await SavedSet.find({ user: req.userId }).sort({ createdAt: -1 }).populate('songs').lean();
  res.json({ sets });
});

router.post('/', async (req, res) => {
  const name = String(req.body?.name ?? '').trim().slice(0, 80);
  const ids = strings(req.body?.songs, 200).filter((id) => mongoose.isValidObjectId(id));
  if (!name || !ids.length) return res.status(400).json({ error: 'A set needs a name and songs.' });
  const allowed = await Song.find({ _id: { $in: ids }, ...visibleTo(req.userId) }).distinct('_id');
  const ok = new Set(allowed.map(String));
  const set = await SavedSet.create({
    user: req.userId,
    name,
    answers: req.body.answers ?? {},
    songs: ids.filter((id) => ok.has(id)),
  });
  res.status(201).json({ id: set.id });
});

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Set not found.' });
  const { deletedCount } = await SavedSet.deleteOne({ _id: req.params.id, user: req.userId });
  if (!deletedCount) return res.status(404).json({ error: 'Set not found.' });
  res.json({ ok: true });
});

export default router;
