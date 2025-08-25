// backend/controllers/authController.js
// User signup/login/logout with password hashing and JWT issuance.

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Player from '../models/player.js';
import env from '../config/env.js';

export async function register(req, res, next) {
  try {
    const { username, password } = req.body;

    if (!username || !password || password.length < 6) {
      return res.status(400).json({ error: 'Invalid username or password' });
    }

    const exists = await Player.findOne({ username });
    if (exists) return res.status(409).json({ error: 'Username already taken' });

    const passwordHash = await bcrypt.hash(password, 12);

    const player = await Player.create({
      username,
      passwordHash
    });

    // Optionally set session for SSR convenience
    req.session.user = { id: player._id.toString(), username: player.username };

    // Issue JWT for API calls
    const token = jwt.sign(
      { sub: player._id.toString(), username: player.username },
      env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Optionally set a cookie with the token for browser clients
    res.cookie('token', token, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 7
    });

    return res.status(201).json({ token, user: { username: player.username } });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    const player = await Player.findOne({ username });
    if (!player) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, player.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    req.session.user = { id: player._id.toString(), username: player.username };

    const token = jwt.sign(
      { sub: player._id.toString(), username: player.username },
      env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 7
    });

    return res.json({ token, user: { username: player.username } });
  } catch (err) {
    return next(err);
  }
}

export async function logout(req, res, next) {
  try {
    // Destroy session and clear token cookie
    req.session.destroy(() => {
      res.clearCookie('token');
      return res.json({ ok: true });
    });
  } catch (err) {
    return next(err);
  }
}
