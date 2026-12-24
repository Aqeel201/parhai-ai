// Parhai AI API on Cloudflare Workers. Same routes as server/ (Express), plain fetch handler.
import { subjects, quizzes, decks, demoProgress } from '../../server/src/content.js';
import { redact } from '../../server/src/redact.js';
import { mockProvider } from '../../server/src/providers/mock.js';
import { detectLiveExamCheating, cheatingRefusal } from '../../server/src/guard.js';
import { signJwt, verifyJwt, hashPassword, checkPassword, sha256Hex } from './crypto.js';
import { SYNC_KEYS, MAX_SYNC_BYTES, MAX_GROUP_MEMBERS, MAX_GROUPS_PER_USER, makeCode, normalizeCode, isCode, pkWeek, weekXpFromStats, isRefusal, displayNameOf } from './features.js';

export const VERSION = '0.5.0';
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
        if (!user) return json({ error: 'No account found with this email.', code: 'no_account' }, 401);
        if (!(await checkPassword(String(b.password || ''), user.passwordHash))) return json({ error: 'Wrong email or password.', code: 'wrong_password' }, 401);
        return json({ token: await signJwt({ sub: user.id }, jwtSecret), user: publicUser(user) });
      }

      if (req.method === 'GET' && path === '/api/me') {
        const { user, bad } = await userFrom(req);
        if (!user) return json({ error: bad ? 'Session expired, please sign in again' : 'Sign in required' }, 401);
        return json({ user: publicUser(user) });
      }
      if (req.method === 'POST' && path === '/api/auth/password') {
        if (!authLimiter('a:' + ipOf(req))) return json({ error: 'Too many tries, please wait a minute.' }, 429);
        const { user, bad } = await userFrom(req);
        if (!user) return json({ error: bad ? 'Session expired, please sign in again' : 'Sign in required' }, 401);
        const b = (await readJson(req)) || {};
        if (!(await checkPassword(String(b.currentPassword || ''), user.passwordHash))) return json({ error: 'Your current password is not right.' }, 403);
        const next = String(b.newPassword || '');
        if (next.length < 6) return json({ error: 'New password needs at least 6 characters.' }, 400);
        if (next.length > 200) return json({ error: 'New password is too long.' }, 400);
        await store.setPassword(user.id, await hashPassword(next));
        return json({ ok: true });
      }

      if (req.method === 'GET' && path === '/api/usage') {
        const { user } = await userFrom(req);
        const key = user ? 'u:' + user.id : 'ip:' + (await sha256Hex(ipOf(req))).slice(0, 24);
        const used = await store.usage(key, pkDay());
        return json({ limit: dailyFree, used: Math.min(used, dailyFree), remaining: Math.max(0, dailyFree - used), day: pkDay() });
      }

      // ---------- account sync (last write wins per key) ----------
      if (path === '/api/sync' && (req.method === 'GET' || req.method === 'POST')) {
        const { user, bad } = await userFrom(req);
        if (!user) return json({ error: bad ? 'Session expired, please sign in again' : 'Sign in required' }, 401);
        if (req.method === 'POST') {
          const b = await readJson(req);
          if (!b || !Array.isArray(b.items)) return json({ error: 'Send items: [{ k, v, updatedAt }].' }, 400);
          if (b.items.length > SYNC_KEYS.length) return json({ error: 'Too many items.' }, 400);
          const applied = [], skipped = [];
          const nowMs = Date.now();
          for (const it of b.items) {
            if (!it || !SYNC_KEYS.includes(it.k)) return json({ error: `Unknown sync key: ${it?.k}` }, 400);
            const at = Number(it.updatedAt);
            if (!Number.isFinite(at) || at <= 0) return json({ error: 'updatedAt must be a timestamp.' }, 400);
            const size = JSON.stringify(it.v ?? null).length;
            if (size > MAX_SYNC_BYTES) return json({ error: `${it.k} is too large to sync.` }, 413);
            // clocks on phones can be wrong; never accept a time more than 1 day ahead of the server
            const ok = await store.putData(user.id, it.k, it.v ?? null, Math.min(at, nowMs + 86400_000));
            (ok ? applied : skipped).push(it.k);
            if (ok && it.k === 'stats') { const wk = pkWeek(); await store.setWeekXp(user.id, wk, weekXpFromStats(it.v, wk)); }
          }
          const items = await store.getData(user.id);
          return json({ applied, skipped, items: items.filter((x) => skipped.includes(x.k)), serverTime: nowMs });
        }
        return json({ items: await store.getData(user.id), serverTime: Date.now() });
      }

      // ---------- study groups ----------
      if (path === '/api/groups' || path.startsWith('/api/groups/')) {
        const { user, bad } = await userFrom(req);
        if (!user) return json({ error: bad ? 'Session expired, please sign in again' : 'Please sign in to use study groups.' }, 401);
        const week = pkWeek();
        const view = async (g) => {
          const board = await store.board(g.id, week);
          return { id: g.id, code: g.code, name: g.name, week, isOwner: g.ownerId === user.id, members: board.length, max: MAX_GROUP_MEMBERS,
            leaderboard: board.map((m, i) => ({ rank: i + 1, name: m.name, xp: m.xp, me: m.userId === user.id })) };
        };
        if (req.method === 'GET' && path === '/api/groups') {
          const gs = await store.groupsOf(user.id);
          return json({ groups: await Promise.all(gs.map(view)), week });
        }
        if (req.method === 'POST' && path === '/api/groups') {
          const b = (await readJson(req)) || {};
          const name = String(b.name || '').replace(/\s+/g, ' ').trim().slice(0, 40);
          if (name.length < 3) return json({ error: 'Group name needs at least 3 characters.' }, 400);
          if ((await store.groupsOf(user.id)).length >= MAX_GROUPS_PER_USER) return json({ error: `You can be in up to ${MAX_GROUPS_PER_USER} groups.` }, 409);
          let code = '';
          for (let i = 0; i < 6 && !code; i++) { const c = makeCode(); if (!(await store.groupByCode(c))) code = c; }
          if (!code) return json({ error: 'Please try again.' }, 503);
          const g = await store.createGroup({ id: crypto.randomUUID(), code, name, ownerId: user.id });
          await store.addMember(g.id, user.id, displayNameOf(user.name, b.displayName));
          return json({ group: await view(g) }, 201);
        }
        if (req.method === 'POST' && path === '/api/groups/join') {
          const b = (await readJson(req)) || {};
          const code = normalizeCode(b.code);
          if (!isCode(code)) return json({ error: 'Invite codes have 6 letters/numbers.' }, 400);
          const g = await store.groupByCode(code);
          if (!g) return json({ error: 'No group with this code. Check it and try again.' }, 404);
          if (await store.isMember(g.id, user.id)) return json({ group: await view(g), already: true });
          if ((await store.groupsOf(user.id)).length >= MAX_GROUPS_PER_USER) return json({ error: `You can be in up to ${MAX_GROUPS_PER_USER} groups.` }, 409);
          if ((await store.memberCount(g.id)) >= MAX_GROUP_MEMBERS) return json({ error: `This group is full (${MAX_GROUP_MEMBERS} members).` }, 409);
          await store.addMember(g.id, user.id, displayNameOf(user.name, b.displayName));
          return json({ group: await view(g) });
        }
        const gm = path.match(/^\/api\/groups\/([\w-]{8,64})(\/leave)?$/);
        if (gm) {
          const g = await store.groupById(gm[1]);
          if (!g || !(await store.isMember(g.id, user.id))) return json({ error: 'Group not found.' }, 404);
          if (req.method === 'GET' && !gm[2]) return json({ group: await view(g) });
          if (req.method === 'POST' && gm[2]) { await store.removeMember(g.id, user.id); return json({ ok: true }); }
        }
        return json({ error: 'Not found' }, 404);
      }

      // ---------- account deletion (Play policy): in the app (signed in + password) or on the website (email + password) ----------
      if (req.method === 'POST' && path === '/api/account/delete') {
        if (!authLimiter('d:' + ipOf(req))) return json({ error: 'Too many tries, please wait a minute.' }, 429);
        const b = (await readJson(req)) || {};
        let { user, bad } = await userFrom(req);
        if (!user && b.email) user = await store.findByEmail(String(b.email).trim());
        if (!user) return json({ error: bad ? 'Session expired, please sign in again' : 'No account found with this email.', code: 'no_account' }, bad ? 401 : 404);
        if (!(await checkPassword(String(b.password || ''), user.passwordHash))) return json({ error: 'Wrong password. Your account was not deleted.', code: 'wrong_password' }, 403);
        if (b.confirm !== 'DELETE') return json({ error: 'Type DELETE to confirm.' }, 400);
        const removed = await store.deleteUser(user.id);
        return json({ ok: true, deleted: true, removed });
      }

      // ---------- answer feedback (no account id, email or IP stored) ----------
      if (req.method === 'POST' && path === '/api/feedback') {
        if (!authLimiter('f:' + ipOf(req))) return json({ error: 'Too many reports, please wait a minute.' }, 429);
        const b = await readJson(req);
        if (!b) return json({ error: 'Invalid JSON.' }, 400);
        const kind = ['up', 'down', 'report'].includes(b.kind) ? b.kind : null;
        if (!kind) return json({ error: 'kind must be up, down or report.' }, 400);
        const answerId = String(b.answerId || '').replace(/[^\w-]/g, '').slice(0, 64);
        if (answerId.length < 3) return json({ error: 'answerId required.' }, 400);
        const reason = kind === 'report' ? (['wrong_answer', 'wrong_steps', 'unclear', 'other'].includes(b.reason) ? b.reason : 'wrong_answer') : null;
        const clip = (x, n) => (x ? redact(String(x)).slice(0, n) : null);
        await store.addFeedback({
          answerId, kind, reason, note: clip(b.note, 280), question: clip(b.question, 300), answer: clip(b.answer, 200),
          topic: clip(b.topic, 60), subject: clip(b.subject, 30), model: clip(b.model, 80), day: pkDay(),
        });
        return json({ ok: true }, 201);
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
        // Live-exam cheating: refuse kindly without calling the AI and without using a free question.
        if (text && detectLiveExamCheating(text).blocked) {
          return json({ answer: cheatingRefusal(text), redacted: false, fallback: false, refused: true, blocked: 'live-exam', limit: dailyFree, remaining: Math.max(0, dailyFree - used) });
        }
        if (used >= dailyFree) return json({ error: `You have used your ${dailyFree} free questions for today. They reset at midnight (Pakistan time).`, limit: true, remaining: 0 }, 429);
        const clean = text ? redact(String(text), user ? [user.name] : []) : undefined;
        const img = imageBase64 ? String(imageBase64).replace(/^data:[^;]+;base64,/, '') : undefined;
        const mt = /^image\/(jpeg|png|webp)$/.test(String(mimeType)) ? mimeType : 'image/jpeg';
        const globalUsed = await store.usage('global', day);
        let answer, fallback = false, refused = false;
        if (provider && globalUsed < globalDailyCap) {
          try {
            answer = await provider.ask({ text: clean, imageBase64: img, mimeType: mt, lang });
            refused = isRefusal(answer);
            if (refused) answer = { ...answer, refused: true };
            else await store.addUsage(key, day); // refused/blocked answers do not use the student's daily 5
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
        return json({ answer, redacted: clean !== undefined && clean !== text, fallback, refused, limit: dailyFree, remaining: Math.max(0, dailyFree - used - (fallback || refused ? 0 : 1)) });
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
