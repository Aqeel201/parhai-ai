// Parhai AI API on Cloudflare Workers. Same routes as server/ (Express), plain fetch handler.
import { subjects, quizzes, decks, demoProgress } from '../../server/src/content.js';
import { redact } from '../../server/src/redact.js';
import { mockProvider } from '../../server/src/providers/mock.js';
import { signJwt, verifyJwt, hashPassword, checkPassword, sha256Hex } from './crypto.js';

export const VERSION = '0.3.0';
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export function ageFromDob(dob, now = new Date()) {
  const d = new Date(dob);
  if (isNaN(d.getTime())) return NaN;
  let age = now.getUTCFullYear() - d.getUTCFullYear();
  const m = now.getUTCMonth() - d.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < d.getUTCDate())) age--;
  return age;
}
/** Day key in Pakistan time (UTC+5), so the free limit resets at midnight PKT. */
export const pkDay = (now = new Date()) => new Date(now.getTime() + 5 * 3600_000).toISOString().slice(0, 10);
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, dob: u.dob, plan: u.plan || 'free' });

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
};
const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS, ...extra } });

/** Simple per-isolate sliding-window limiter (best effort; the daily limit in the store is the hard one). */
export function minuteLimiter(limit) {
  const hits = new Map();
  return (key, now = Date.now()) => {
    const arr = (hits.get(key) || []).filter((t) => now - t < 60_000);
    if (arr.length >= limit) { hits.set(key, arr); return false; }
    arr.push(now); hits.set(key, arr);
    if (hits.size > 5000) hits.clear();
    return true;
  };
}

/**
 * @param {{ store: any, provider: any, jwtSecret: string, dailyFree?: number, globalDailyCap?: number, perMinute?: number }} deps
 */
export function createApp({ store, provider, jwtSecret, dailyFree = 5, globalDailyCap = 250, perMinute = 6 }) {
  if (!jwtSecret) throw new Error('JWT secret required');
  const allow = minuteLimiter(perMinute);
  const authLimiter = minuteLimiter(20);

  async function userFrom(req) {
    const h = req.headers.get('authorization') || '';
    const token = h.startsWith('Bearer ') ? h.slice(7) : '';
    if (!token) return { user: null };
    try { const { sub } = await verifyJwt(token, jwtSecret); return { user: await store.findById(sub), token: true }; } catch { return { user: null, bad: true }; }
  }
  const readJson = async (req) => { try { return await req.json(); } catch { return null; } };
  const ipOf = (req) => req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || 'local';

  return async function handle(req) {
    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    try {
      if (req.method === 'GET' && (path === '/' || path === '/api/health')) {
        return json({ ok: true, provider: provider?.name || 'mock', model: provider?.model, store: store.kind, version: VERSION });
      }

      if (req.method === 'POST' && path === '/api/auth/signup') {
        if (!authLimiter('a:' + ipOf(req))) return json({ error: 'Too many tries, please wait a minute.' }, 429);
        const b = await readJson(req);
        if (!b) return json({ error: 'Invalid JSON.' }, 400);
        const { email, password, dob, confirm18, name } = b;
        if (!email || !/^\S+@\S+\.\S+$/.test(email)) return json({ error: 'Please enter a valid email.' }, 400);
        if (!password || String(password).length < 6) return json({ error: 'Password needs at least 6 characters.' }, 400);
        const age = ageFromDob(dob);
        if (isNaN(age)) return json({ error: 'Please enter your date of birth.' }, 400);
        if (age < 18) return json({ error: 'Parhai AI is only for students aged 18 and over.' }, 403);
        if (confirm18 !== true) return json({ error: 'Please confirm you are 18 or older.' }, 400);
        if (await store.findByEmail(email)) return json({ error: 'An account with this email already exists. Please sign in.' }, 409);
        const displayName = (name && String(name).trim().slice(0, 60)) || String(email).split('@')[0].split(/[._-]/).filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1)).join(' ');
        const user = await store.create({ email, name: displayName, dob: String(dob).slice(0, 10), passwordHash: await hashPassword(String(password)), plan: 'free', confirmed18At: new Date().toISOString() });
        return json({ token: await signJwt({ sub: user.id }, jwtSecret), user: publicUser(user) }, 201);
      }

      if (req.method === 'POST' && path === '/api/auth/login') {
        if (!authLimiter('a:' + ipOf(req))) return json({ error: 'Too many tries, please wait a minute.' }, 429);
        const b = (await readJson(req)) || {};
        const user = b.email ? await store.findByEmail(String(b.email)) : null;
        if (!user || !(await checkPassword(String(b.password || ''), user.passwordHash))) return json({ error: 'Wrong email or password.' }, 401);
        return json({ token: await signJwt({ sub: user.id }, jwtSecret), user: publicUser(user) });
      }

      if (req.method === 'GET' && path === '/api/me') {
        const { user, bad } = await userFrom(req);
        if (!user) return json({ error: bad ? 'Session expired, please sign in again' : 'Sign in required' }, 401);
        return json({ user: publicUser(user) });
      }
      if (req.method === 'GET' && path === '/api/subjects') return json({ subjects });

      if (req.method === 'POST' && path === '/api/ask') {
        const ip = ipOf(req);
        if (!allow('q:' + ip)) return json({ error: 'Too many questions, please wait a minute.' }, 429);
        const b = await readJson(req);
        if (!b) return json({ error: 'Invalid JSON.' }, 400);
        const { text, imageBase64, mimeType, lang } = b;
        if (!text && !imageBase64) return json({ error: 'Send a question as text or a photo.' }, 400);
        if (text && String(text).length > 4000) return json({ error: 'Question is too long.' }, 400);
        if (imageBase64 && (typeof imageBase64 !== 'string' || imageBase64.length * 0.75 > MAX_IMAGE_BYTES)) return json({ error: 'Photo is too large.' }, 413);
        const { user } = await userFrom(req);
        const day = pkDay();
        const key = user ? 'u:' + user.id : 'ip:' + (await sha256Hex(ip)).slice(0, 24);
        const used = await store.usage(key, day);
        if (used >= dailyFree) return json({ error: `You have used your ${dailyFree} free questions for today. They reset at midnight (Pakistan time).`, limit: true, remaining: 0 }, 429);
        const clean = text ? redact(String(text), user ? [user.name] : []) : undefined;
        const img = imageBase64 ? String(imageBase64).replace(/^data:[^;]+;base64,/, '') : undefined;
        const mt = /^image\/(jpeg|png|webp)$/.test(String(mimeType)) ? mimeType : 'image/jpeg';
        const globalUsed = await store.usage('global', day);
        let answer, fallback = false;
        if (provider && globalUsed < globalDailyCap) {
          try {
            answer = await provider.ask({ text: clean, imageBase64: img, mimeType: mt, lang });
            await store.addUsage(key, day);
            await store.addUsage('global', day);
          } catch (e) {
            console.error('[ask] provider failed:', e?.message || e);
          }
        }
        if (!answer) {
          fallback = true;
          const m = await mockProvider.ask({ text: clean, imageBase64: img });
          answer = { ...m, provider: 'mock-fallback', ai: false };
        }
        return json({ answer, redacted: clean !== undefined && clean !== text, fallback, remaining: Math.max(0, dailyFree - used - (fallback ? 0 : 1)) });
      }

      let m;
      if (req.method === 'GET' && (m = path.match(/^\/api\/quiz\/([\w-]+)$/))) {
        const quiz = quizzes[m[1]];
        return quiz ? json({ quiz }) : json({ error: 'Quiz not found', topics: Object.keys(quizzes) }, 404);
      }
      if (req.method === 'GET' && (m = path.match(/^\/api\/flashcards\/([\w-]+)$/))) {
        const deck = decks[m[1]];
        return deck ? json({ deck }) : json({ error: 'Deck not found', decks: Object.keys(decks) }, 404);
      }
      if (req.method === 'GET' && path === '/api/progress') {
        const { user } = await userFrom(req);
        return json({ progress: demoProgress(user?.name), demo: true });
      }
      return json({ error: 'Not found' }, 404);
    } catch (e) {
      console.error(e);
      return json({ error: 'Server error' }, 500);
    }
  };
}
