import { describe, it, expect, beforeEach } from 'vitest';
import { createApp, pkDay, minuteLimiter } from '../src/app.js';
import { memoryStore } from '../src/store.js';
import { workersAiProvider } from '../src/ai.js';
import { signJwt, verifyJwt, hashPassword, checkPassword } from '../src/crypto.js';
import worker from '../src/index.js';

const reply = JSON.stringify({ question: 'Car speed', topic: 'Kinematics', subject: 'physics', tags: ['Physics', 'Motion · ECAT'], steps: [{ title: 'Use v = u + at', math: 'v = 0 + 2 × 5' }], answer: '10 m/s', check: 'units ✓' });
const fakeAI = (impl) => { const ai = { calls: [], async run(model, input) { ai.calls.push({ model, input }); return impl ? impl(model, input) : { choices: [{ message: { content: '```json\n' + reply + '\n```' } }] }; } }; return ai; };
const post = (path, body, headers = {}) => new Request('https://w.test' + path, { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '1.2.3.4', ...headers }, body: JSON.stringify(body) });
const get = (path, headers = {}) => new Request('https://w.test' + path, { headers });
const adult = '2000-01-15';

let ai, h;
beforeEach(() => { ai = fakeAI(); h = createApp({ store: memoryStore(), provider: workersAiProvider(ai), jwtSecret: 'test-secret', perMinute: 100 }); });

describe('crypto', () => {
  it('signs and verifies JWT, rejects tampering', async () => {
    const t = await signJwt({ sub: 'u1' }, 's');
    expect((await verifyJwt(t, 's')).sub).toBe('u1');
    await expect(verifyJwt(t, 'other')).rejects.toThrow();
    await expect(verifyJwt(t.slice(0, -2) + 'xx', 's')).rejects.toThrow();
  });
  it('hashes passwords with PBKDF2', async () => {
    const hsh = await hashPassword('secret12', 1000);
    expect(hsh).toMatch(/^pbkdf2\$1000\$/);
    expect(await checkPassword('secret12', hsh)).toBe(true);
    expect(await checkPassword('wrong', hsh)).toBe(false);
  });
});

describe('auth', () => {
  it('signs up an adult and logs in', async () => {
    const r = await h(post('/api/auth/signup', { email: 'Sara@x.pk', password: 'secret12', dob: adult, confirm18: true }));
    expect(r.status).toBe(201);
    const { token, user } = await r.json();
    expect(user.email).toBe('sara@x.pk');
    const me = await h(get('/api/me', { authorization: 'Bearer ' + token }));
    expect((await me.json()).user.name).toBe('Sara');
    const l = await h(post('/api/auth/login', { email: 'sara@x.pk', password: 'secret12' }));
    expect(l.status).toBe(200);
    expect((await h(post('/api/auth/login', { email: 'sara@x.pk', password: 'nope00' }))).status).toBe(401);
    expect((await h(post('/api/auth/signup', { email: 'sara@x.pk', password: 'secret12', dob: adult, confirm18: true }))).status).toBe(409);
  });
  it('blocks under-18 and missing confirmation', async () => {
    const teen = new Date(Date.now() - 16 * 365.25 * 86400e3).toISOString().slice(0, 10);
    expect((await h(post('/api/auth/signup', { email: 't@x.pk', password: 'secret12', dob: teen, confirm18: true }))).status).toBe(403);
    expect((await h(post('/api/auth/signup', { email: 'a@x.pk', password: 'secret12', dob: adult }))).status).toBe(400);
  });
});

describe('content routes', () => {
  it('serves subjects, quiz, flashcards, progress, health, CORS', async () => {
    expect((await (await h(get('/api/subjects'))).json()).subjects.length).toBeGreaterThan(3);
    expect((await h(get('/api/quiz/mdcat-biology'))).status).toBe(200);
    expect((await h(get('/api/quiz/nope'))).status).toBe(404);
    expect((await h(get('/api/flashcards/nope'))).status).toBe(404);
    expect((await (await h(get('/api/progress'))).json()).demo).toBe(true);
    const hl = await h(get('/api/health'));
    expect((await hl.json()).provider).toBe('cloudflare-workers-ai');
    expect(hl.headers.get('access-control-allow-origin')).toBe('*');
    expect((await h(new Request('https://w.test/api/ask', { method: 'OPTIONS' }))).status).toBe(204);
  });
});

describe('/api/ask', () => {
  it('answers live with Workers AI and labels it', async () => {
    const r = await h(post('/api/ask', { text: 'A car starts from rest at 2 m/s² for 5 s. Final speed?', lang: 'en' }));
    const b = await r.json();
    expect(r.status).toBe(200);
    expect(b.answer.answer).toBe('10 m/s');
    expect(ai.calls[0].input.chat_template_kwargs).toEqual({ enable_thinking: false });
    expect(b.answer.ai).toBe(true);
    expect(b.answer.provider).toBe('cloudflare-workers-ai');
    expect(b.fallback).toBe(false);
    expect(b.remaining).toBe(4);
    expect(ai.calls[0].input.messages[0].content).toMatch(/MDCAT/);
  });
  it('sends photos as an image part', async () => {
    await h(post('/api/ask', { imageBase64: 'data:image/png;base64,aGk=', mimeType: 'image/png' }));
    const parts = ai.calls[0].input.messages[1].content;
    expect(parts[1].image_url.url).toBe('data:image/png;base64,aGk=');
  });
  it('strips personal data before calling the AI', async () => {
    const r = await h(post('/api/ask', { text: 'my name is Bilal Ahmed, call 0300-1234567 or bilal@x.pk, CNIC 35202-1234567-3: what is 2+2?' }));
    expect((await r.json()).redacted).toBe(true);
    const sent = JSON.stringify(ai.calls[0].input.messages[1]);
    expect(sent).not.toMatch(/Bilal|1234567|bilal@x\.pk/);
  });
  it('enforces 5 free questions a day per user', async () => {
    const s = await (await h(post('/api/auth/signup', { email: 'q@x.pk', password: 'secret12', dob: adult, confirm18: true }))).json();
    const auth = { authorization: 'Bearer ' + s.token };
    for (let i = 0; i < 5; i++) expect((await h(post('/api/ask', { text: 'q' + i }, auth))).status).toBe(200);
    const r = await h(post('/api/ask', { text: 'sixth' }, auth));
    expect(r.status).toBe(429);
    expect((await r.json()).limit).toBe(true);
    // another anonymous device still has its own 5
    expect((await h(post('/api/ask', { text: 'x' }, { 'cf-connecting-ip': '9.9.9.9' }))).status).toBe(200);
  });
  it('falls back to the offline sample answer when the AI fails, without using quota', async () => {
    const bad = createApp({ store: memoryStore(), provider: workersAiProvider(fakeAI(() => { throw new Error('3040 capacity'); })), jwtSecret: 's', perMinute: 100 });
    const b = await (await bad(post('/api/ask', { text: 'Differentiate y = x² sin x' }))).json();
    expect(b.fallback).toBe(true);
    expect(b.answer.provider).toBe('mock-fallback');
    expect(b.answer.ai).toBe(false);
    expect(b.remaining).toBe(5);
  });
  it('tries the backup model when the primary fails', async () => {
    const flaky = fakeAI((model) => { if (model.includes('gemma')) throw new Error('busy'); return { choices: [{ message: { content: reply } }] }; });
    const app = createApp({ store: memoryStore(), provider: workersAiProvider(flaky), jwtSecret: 's', perMinute: 100 });
    const b = await (await app(post('/api/ask', { text: 'x' }))).json();
    expect(b.fallback).toBe(false);
    expect(b.answer.model).toContain('mistral');
  });
  it('uses the offline answer once the global daily cap is reached', async () => {
    const capped = createApp({ store: memoryStore(), provider: workersAiProvider(ai), jwtSecret: 's', globalDailyCap: 0, perMinute: 100 });
    expect((await (await capped(post('/api/ask', { text: 'x' }))).json()).fallback).toBe(true);
    expect(ai.calls.length).toBe(0);
  });
  it('validates input and rate-limits per minute', async () => {
    expect((await h(post('/api/ask', {}))).status).toBe(400);
    expect((await h(post('/api/ask', { text: 'x'.repeat(4001) }))).status).toBe(400);
    expect((await h(post('/api/ask', { imageBase64: 'A'.repeat(6_000_000) }))).status).toBe(413);
    const lim = createApp({ store: memoryStore(), provider: workersAiProvider(ai), jwtSecret: 's', perMinute: 2 });
    await lim(post('/api/ask', { text: 'a' })); await lim(post('/api/ask', { text: 'b' }));
    expect((await lim(post('/api/ask', { text: 'c' }))).status).toBe(429);
  });
});

describe('helpers + entry', () => {
  it('pkDay rolls over at midnight Pakistan time', () => {
    expect(pkDay(new Date('2026-12-25T18:59:00Z'))).toBe('2026-12-25');
    expect(pkDay(new Date('2026-12-25T19:00:00Z'))).toBe('2026-12-26');
  });
  it('minute limiter frees up after a minute', () => {
    const l = minuteLimiter(1); expect(l('k', 0)).toBe(true); expect(l('k', 1000)).toBe(false); expect(l('k', 61_000)).toBe(true);
  });
  it('worker entry runs with env bindings', async () => {
    const r = await worker.fetch(get('/api/health'), { JWT_SECRET: 'x', AI: fakeAI() });
    expect((await r.json()).ok).toBe(true);
  });
});
