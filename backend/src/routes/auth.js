import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { rateLimit } from 'express-rate-limit';
import User from '../models/User.js';
import { requireUser, signToken } from '../middleware/auth.js';

const router = Router();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: { error: 'Too many attempts. Try again in a few minutes.' },
});
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/register', limiter, async (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  if (!name || name.length > 60) return res.status(400).json({ error: 'Enter your name.' });
  if (!EMAIL.test(email)) return res.status(400).json({ error: 'Enter a valid email.' });
  // bcrypt only reads the first 72 bytes.
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ error: 'Password must be 8 to 72 characters.' });
  }
  if (await User.exists({ email })) {
    return res.status(409).json({ error: 'That email already has an account.' });
  }
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: signToken(user), user: user.toPublic() });
});

router.post('/login', limiter, async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const user = await User.findOne({ email }).select('+passwordHash');
  const ok = user && (await bcrypt.compare(String(req.body?.password ?? ''), user.passwordHash));
  if (!ok) return res.status(401).json({ error: 'Wrong email or password.' });
  res.json({ token: signToken(user), user: user.toPublic() });
});

router.get('/me', requireUser, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).json({ error: 'Please sign in first.' });
  res.json({ user: user.toPublic() });
});

export default router;
