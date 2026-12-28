import jwt from 'jsonwebtoken';

export const signToken = (user) =>
  jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '30d' });

/** Sets req.userId when a valid token is sent. Never rejects. */
export function readUser(req, _res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme === 'Bearer' && token) {
    try {
      req.userId = jwt.verify(token, process.env.JWT_SECRET).sub;
    } catch {
      // Invalid or expired token: treat as signed out.
    }
  }
  next();
}

export function requireUser(req, res, next) {
  if (!req.userId) return res.status(401).json({ error: 'Please sign in first.' });
  next();
}
