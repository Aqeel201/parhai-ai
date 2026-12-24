import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp, ageFromDob } from '../src/app.js';
import { memoryStore } from '../src/store.js';
import { mockProvider } from '../src/providers/index.js';

const adultDob = () => { const d = new Date(); d.setUTCFullYear(d.getUTCFullYear() - 20); return d.toISOString().slice(0, 10); };
const minorDob = () => { const d = new Date(); d.setUTCFullYear(d.getUTCFullYear() - 17); return d.toISOString().slice(0, 10); };
let app;
beforeEach(() => { app = createApp({ store: memoryStore(), provider: mockProvider, jwtSecret: 'test-secret', rateLimitPerMin: 1000 }); });

describe('health', () => {
  it('reports provider and store', async () => {
    const r = await request(app).get('/api/health');
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ ok: true, provider: 'mock', store: 'memory' });
  });
});

describe('auth', () => {
  it('signs up an adult and logs in', async () => {
    const s = await request(app).post('/api/auth/signup').send({ email: 'Sara.Ali@example.com', password: 'secret12', dob: adultDob(), confirm18: true });
    expect(s.status).toBe(201);
    expect(s.body.token).toBeTruthy();
    expect(s.body.user).toMatchObject({ email: 'sara.ali@example.com', name: 'Sara Ali', plan: 'free' });
    expect(s.body.user.passwordHash).toBeUndefined();
    const l = await request(app).post('/api/auth/login').send({ email: 'sara.ali@example.com', password: 'secret12' });
    expect(l.status).toBe(200);
    const me = await request(app).get('/api/me').set('Authorization', `Bearer ${l.body.token}`);
    expect(me.body.user.email).toBe('sara.ali@example.com');
  });
  it('blocks under-18 sign-ups', async () => {
    const r = await request(app).post('/api/auth/signup').send({ email: 'kid@example.com', password: 'secret12', dob: minorDob(), confirm18: true });
    expect(r.status).toBe(403);
  });
  it('requires the 18+ confirmation', async () => {
    const r = await request(app).post('/api/auth/signup').send({ email: 'a@example.com', password: 'secret12', dob: adultDob(), confirm18: false });
    expect(r.status).toBe(400);
  });
  it('rejects duplicate emails and wrong passwords', async () => {
    await request(app).post('/api/auth/signup').send({ email: 'b@example.com', password: 'secret12', dob: adultDob(), confirm18: true });
    const dup = await request(app).post('/api/auth/signup').send({ email: 'b@example.com', password: 'secret12', dob: adultDob(), confirm18: true });
    expect(dup.status).toBe(409);
    const bad = await request(app).post('/api/auth/login').send({ email: 'b@example.com', password: 'nope-nope' });
    expect(bad.status).toBe(401);
  });
  it('protects /api/me', async () => {
    expect((await request(app).get('/api/me')).status).toBe(401);
    expect((await request(app).get('/api/me').set('Authorization', 'Bearer junk')).status).toBe(401);
  });
  it('computes age correctly around birthdays', () => {
    expect(ageFromDob('2006-03-14', new Date('2024-03-13T00:00:00Z'))).toBe(17);
    expect(ageFromDob('2006-03-14', new Date('2024-03-14T00:00:00Z'))).toBe(18);
  });
});

describe('content', () => {
  it('lists subjects', async () => {
    const r = await request(app).get('/api/subjects');
    expect(r.body.subjects.map((s) => s.id)).toContain('biology');
  });
  it('serves quizzes and 404s unknown ones', async () => {
    const r = await request(app).get('/api/quiz/mdcat-biology');
    expect(r.body.quiz.questions).toHaveLength(20);
    expect((await request(app).get('/api/quiz/nope')).status).toBe(404);
  });
  it('serves flashcard decks', async () => {
    const r = await request(app).get('/api/flashcards/hybridisation');
    expect(r.body.deck.cards.length).toBeGreaterThan(0);
    expect((await request(app).get('/api/flashcards/nope')).status).toBe(404);
  });
  it('serves demo progress', async () => {
    const r = await request(app).get('/api/progress');
    expect(r.body.progress.streak).toBe(12);
  });
});

describe('ask', () => {
  it('answers a text question with steps', async () => {
    const r = await request(app).post('/api/ask').send({ text: 'Differentiate y = x² sin x' });
    expect(r.status).toBe(200);
    expect(r.body.answer.steps.length).toBeGreaterThan(1);
    expect(r.body.answer.answer).toContain('2x sin x');
    expect(r.body.answer.provider).toBe('mock');
  });
  it('accepts an image', async () => {
    const r = await request(app).post('/api/ask').send({ imageBase64: Buffer.from('fake-image').toString('base64') });
    expect(r.status).toBe(200);
    expect(r.body.answer.steps.length).toBeGreaterThan(0);
  });
  it('rejects empty questions', async () => {
    expect((await request(app).post('/api/ask').send({})).status).toBe(400);
  });
  it('strips personal data before calling the provider', async () => {
    let seen = '';
    const spy = { name: 'spy', ask: async ({ text }) => { seen = text; return mockProvider.ask({ text }); } };
    const a = createApp({ store: memoryStore(), provider: spy, jwtSecret: 't' });
    const r = await request(a).post('/api/ask').send({ text: 'My name is Ayesha Khan, call 0349-1234567 or ayesha@gmail.com, CNIC 71101-1234567-1. What is 2+2?' });
    expect(r.status).toBe(200);
    expect(r.body.redacted).toBe(true);
    expect(seen).not.toMatch(/Ayesha|0349|ayesha@gmail|71101/);
    expect(seen).toContain('What is 2+2?');
  });
  it('falls back to a mock answer when the provider fails', async () => {
    const broken = { name: 'broken', ask: async () => { throw new Error('quota'); } };
    const a = createApp({ store: memoryStore(), provider: broken, jwtSecret: 't' });
    const r = await request(a).post('/api/ask').send({ text: 'hello' });
    expect(r.status).toBe(200);
    expect(r.body.fallback).toBe(true);
    const strict = createApp({ store: memoryStore(), provider: broken, jwtSecret: 't', fallbackToMock: false });
    expect((await request(strict).post('/api/ask').send({ text: 'hello' })).status).toBe(502);
  });
});

describe('live-exam cheating filter (Express)', () => {
  it('refuses without calling the AI provider', async () => {
    let called = false;
    const spy = { name: 'spy', ask: async (x) => { called = true; return mockProvider.ask(x); } };
    const a = createApp({ store: memoryStore(), provider: spy, jwtSecret: 't', rateLimitPerMin: 1000 });
    const r = await request(a).post('/api/ask').send({ text: 'paper chal raha hai jaldi batao' });
    expect(r.status).toBe(200);
    expect(r.body.refused).toBe(true);
    expect(r.body.answer.refused).toBe(true);
    expect(called).toBe(false);
    const n = await request(a).post('/api/ask').send({ text: 'How should I prepare for my exam next week?' });
    expect(n.body.refused).toBeUndefined();
    expect(called).toBe(true);
  });
});
