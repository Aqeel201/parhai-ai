import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import { subjects, quizzes, decks, demoProgress } from './content.js';
import { redact } from './redact.js';
import { detectLiveExamCheating, cheatingRefusal } from './guard.js';
import { mockProvider } from './providers/index.js';

export function ageFromDob(dob, now = new Date()) {
  const d = new Date(dob);
  if (isNaN(d.getTime())) return NaN;
  let age = now.getUTCFullYear() - d.getUTCFullYear();
  const m = now.getUTCMonth() - d.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < d.getUTCDate())) age--;
  return age;
}
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, dob: u.dob, plan: u.plan || 'free', level: u.level, exam: u.exam, subjects: u.subjects, lang: u.lang });
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

/**
 * @param {{ store: any, provider: any, jwtSecret: string, fallbackToMock?: boolean, rateLimitPerMin?: number }} deps
 */
export function createApp({ store, provider = mockProvider, jwtSecret, fallbackToMock = true, rateLimitPerMin = 30 }) {
  if (!jwtSecret) throw new Error('JWT secret required');
  const app = express();
  app.disable('x-powered-by');
  app.use(cors());
  app.use(express.json({ limit: '6mb' }));

  const sign = (u) => jwt.sign({ sub: u.id }, jwtSecret, { expiresIn: '30d' });
  const auth = (required) => async (req, res, next) => {
    const h = req.get('authorization') || '';
    const token = h.startsWith('Bearer ') ? h.slice(7) : '';
    if (!token) return required ? res.status(401).json({ error: 'Sign in required' }) : next();
    try {
      const { sub } = jwt.verify(token, jwtSecret);
      req.user = await store.findById(sub);
      if (!req.user && required) return res.status(401).json({ error: 'Sign in required' });
      next();
    } catch {
      return required ? res.status(401).json({ error: 'Session expired, please sign in again' }) : next();
    }
  };

  app.get('/api/health', (_req, res) => res.json({ ok: true, provider: provider.name, store: store.kind, version: '0.1.0' }));

  app.post('/api/auth/signup', async (req, res) => {
    const { email, password, dob, confirm18, name } = req.body || {};
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Please enter a valid email.' });
    if (!password || String(password).length < 6) return res.status(400).json({ error: 'Password needs at least 6 characters.' });
    const age = ageFromDob(dob);
    if (isNaN(age)) return res.status(400).json({ error: 'Please enter your date of birth.' });
    if (age < 18) return res.status(403).json({ error: 'Parhai AI is only for students aged 18 and over.' });
    if (confirm18 !== true) return res.status(400).json({ error: 'Please confirm you are 18 or older.' });
    if (await store.findByEmail(email)) return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
    const displayName = (name && String(name).trim()) || String(email).split('@')[0].split(/[._-]/).filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1)).join(' ');
    const user = await store.create({ email, name: displayName, dob, passwordHash: await bcrypt.hash(String(password), 10), plan: 'free', confirmed18At: new Date().toISOString() });
    res.status(201).json({ token: sign(user), user: publicUser(user) });
  });

  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body || {};
    const user = email ? await store.findByEmail(String(email)) : null;
    if (!user || !(await bcrypt.compare(String(password || ''), user.passwordHash))) return res.status(401).json({ error: 'Wrong email or password.' });
    res.json({ token: sign(user), user: publicUser(user) });
  });

  app.get('/api/me', auth(true), (req, res) => res.json({ user: publicUser(req.user) }));
  app.get('/api/subjects', (_req, res) => res.json({ subjects }));

  const askLimiter = rateLimit({ windowMs: 60_000, limit: rateLimitPerMin, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Too many questions, please wait a minute.' } });
  app.post('/api/ask', askLimiter, auth(false), async (req, res) => {
    const { text, imageBase64, mimeType, lang } = req.body || {};
    if (!text && !imageBase64) return res.status(400).json({ error: 'Send a question as text or a photo.' });
    if (text && String(text).length > 4000) return res.status(400).json({ error: 'Question is too long.' });
    if (imageBase64 && (typeof imageBase64 !== 'string' || imageBase64.length * 0.75 > MAX_IMAGE_BYTES)) return res.status(413).json({ error: 'Photo is too large.' });
    if (text && detectLiveExamCheating(text).blocked) return res.json({ answer: cheatingRefusal(text), refused: true, blocked: 'live-exam' });
    const clean = text ? redact(String(text), req.user ? [req.user.name] : []) : undefined;
    const img = imageBase64 ? String(imageBase64).replace(/^data:[^;]+;base64,/, '') : undefined;
    try {
      const answer = await provider.ask({ text: clean, imageBase64: img, mimeType, lang });
      res.json({ answer, redacted: clean !== text });
    } catch (e) {
      console.error('[ask] provider failed:', e.message);
      if (!fallbackToMock) return res.status(502).json({ error: 'AI is busy right now, please try again.' });
      const answer = await mockProvider.ask({ text: clean, imageBase64: img });
      res.json({ answer: { ...answer, provider: 'mock-fallback' }, redacted: clean !== text, fallback: true });
    }
  });

  app.get('/api/quiz/:topic', (req, res) => {
    const quiz = quizzes[req.params.topic];
    if (!quiz) return res.status(404).json({ error: 'Quiz not found', topics: Object.keys(quizzes) });
    res.json({ quiz });
  });
  app.get('/api/flashcards/:deck', (req, res) => {
    const deck = decks[req.params.deck];
    if (!deck) return res.status(404).json({ error: 'Deck not found', decks: Object.keys(decks) });
    res.json({ deck });
  });
  app.get('/api/progress', auth(false), (req, res) => res.json({ progress: demoProgress(req.user?.name), demo: true }));

  app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' });
    if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  });
  return app;
}
