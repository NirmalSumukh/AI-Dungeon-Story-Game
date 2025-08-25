// backend/app.js
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import express from 'express';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db.js';
import env from './config/env.js';
import authRoutes from './routes/auth.js';
import gameRoutes from './routes/game.js';
import errorHandler from './middleware/errorHandler.js';
import mongoose from 'mongoose';

const app = express();

console.log('PPLX key loaded?', !!env.PPLX_API_KEY);
// Connect to MongoDB at app boot
await connectDB(env.MONGO_URI);

// Security headers
app.use(helmet());

// CORS
app.use(cors({ origin: true, credentials: true }));

// Logging
if (env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Body parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Cookie parser
app.use(cookieParser());

// Sessions
app.use(
  session({
    secret: env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      clientPromise: (async () => mongoose.connection.getClient())()
    }),
    cookie: {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24
    }
  })
);

// EJS setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use('/static', express.static(path.join(__dirname, 'public')));

// Health check
app.get('/health', (req, res) => {
  res.json({ ok: true });
});

// Home page
app.get('/', (req, res) => {
  res.render('index', { user: req.session.user || null });
});

// Authentication pages (public)
app.get('/login', (req, res) => {
  if (req.session.user) {
    return res.redirect('/');
  }
  res.render('login', { user: req.session.user || null });
});

app.get('/register', (req, res) => {
  if (req.session.user) {
    return res.redirect('/');
  }
  res.render('register', { user: req.session.user || null });
});

// Protected pages (require login)
app.get('/game', (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  res.render('game', { user: req.session.user });
});

app.get('/map', (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  res.render('map', { user: req.session.user });
});

app.get('/profile', (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  res.render('profile', { user: req.session.user });
});

app.get('/admin', (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  res.render('admin', { user: req.session.user });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/game', gameRoutes);

// Error handler (must be last)
app.use(errorHandler);

export default app;
