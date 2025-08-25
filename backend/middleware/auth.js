// backend/middleware/auth.js
// JWT authentication middleware for API routes.

import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export function authenticateJWT(req, res, next) {
  // Expect Bearer token; fallback to cookie if needed.
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.substring(7)
    : req.cookies?.token;

  if (!token) {
    return res.status(401).json({ error: 'Missing auth token' });
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    req.user = { id: payload.sub, username: payload.username };
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}
