// v0.4.0 routes: account sync, study groups, refusals, usage, feedback, change password.
import { describe, it, expect, beforeEach } from 'vitest';
import { createApp } from '../src/app.js';
import { memoryStore } from '../src/store.js';
import { workersAiProvider } from '../src/ai.js';
import { makeCode, normalizeCode, isCode, pkWeek, weekXpFromStats, isRefusal, displayNameOf, MAX_GROUP_MEMBERS } from '../src/features.js';

const ok = JSON.stringify({ question: 'q', topic: 'T', subject: 'physics', tags: ['Physics'], steps: [{ title: 'Use v = u + at' }], answer: '10 m/s' });
const refuse = JSON.stringify({ question: 'q', topic: 'Safety', subject: 'general', tags: ['General'], steps: [{ title: 'Not something I can do', text: 'Please study it yourself after the exam.' }], answer: "I can't help with that." });
const fakeAI = (content) => ({ async run() { return { choices: [{ message: { content: content() } }] }; } });
const post = (path, body, headers = {}) => new Request('https://w.test' + path, { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '1.2.3.4', ...headers }, body: JSON.stringify(body) });
const get = (path, headers = {}) => new Request('https://w.test' + path, { headers: { 'cf-connecting-ip': '1.2.3.4', ...headers } });
const adult = '2000-01-15';

let reply, store, h;
beforeEach(() => { reply = ok; store = memoryStore(); h = createApp({ store, provider: workersAiProvider(fakeAI(() => reply)), jwtSecret: 't', perMinute: 1000 }); });
let n = 0;
async function account(name = 'Ayesha Khan', ip = '7.7.7.' + (n++ % 200)) {
  const email = `u${n++}@x.pk`;
  const r = await h(post('/api/auth/signup', { email, password: 'secret12', dob: adult, confirm18: true, name }, { 'cf-connecting-ip': ip }));
  const b = await r.json();
  return { email, auth: { authorization: 'Bearer ' + b.token }, user: b.user };
}

describe('helpers', () => {
  it('makes 6-char invite codes without look-alike characters', () => {
    for (let i = 0; i < 50; i++) { const c = makeCode(); expect(isCode(c)).toBe(true); expect(c).not.toMatch(/[01OIL]/); }
    expect(normalizeCode(' parhai-ab3 xyz ')).toBe('AB3XYZ');
    expect(isCode('AB3XY')).toBe(false);
  });
  it('pkWeek is Monday in Pakistan time', () => {
    expect(pkWeek(new Date('2026-12-25T10:00:00Z'))).toBe('2026-12-21'); // Friday
    expect(pkWeek(new Date('2026-12-27T19:30:00Z'))).toBe('2026-12-28'); // Monday 00:30 PKT
  });
  it('weekly XP comes from days[].xp, else quiz XP of the week', () => {
    expect(weekXpFromStats({ days: { '2026-12-21': { xp: 30 }, '2026-12-27': { xp: 5 }, '2026-12-20': { xp: 99 } } }, '2026-12-21')).toBe(35);
    expect(weekXpFromStats({ days: {}, quizzes: [{ day: '2026-12-22', xp: 40 }, { day: '2026-12-01', xp: 70 }] }, '2026-12-21')).toBe(40);
    expect(weekXpFromStats(null, '2026-12-21')).toBe(0);
  });
  it('detects refusals', () => {
    expect(isRefusal(JSON.parse(refuse))).toBe(true);
    expect(isRefusal({ answer: 'I cannot help with that request', steps: [] })).toBe(true);
    expect(isRefusal({ answer: 'Sorry', steps: [{ title: 'Safety', text: 'I cannot fulfill this request.' }] })).toBe(true);
    expect(isRefusal(JSON.parse(ok))).toBe(false);
  });
  it('display name is first name + initial, never an email', () => {
    expect(displayNameOf('Ayesha Khan')).toBe('Ayesha K.');
    expect(displayNameOf('Ali', 'a@b.pk')).toBe('Ali');
    expect(displayNameOf('Ali Raza', 'Topper 27')).toBe('Topper 27');
  });
});

describe('login + password', () => {
  it('tells the app when there is no account (for the v0.2 migration offer)', async () => {
    const r = await h(post('/api/auth/login', { email: 'nobody@x.pk', password: 'secret12' }));
    expect(r.status).toBe(401);
    expect((await r.json()).code).toBe('no_account');
    const a = await account();
    const w = await h(post('/api/auth/login', { email: a.email, password: 'wrong00' }));
    expect((await w.json()).code).toBe('wrong_password');
  });
  it('changes password when signed in', async () => {
    const a = await account();
    expect((await h(post('/api/auth/password', { currentPassword: 'secret12', newPassword: 'newpass9' }))).status).toBe(401);
    expect((await h(post('/api/auth/password', { currentPassword: 'nope00', newPassword: 'newpass9' }, a.auth))).status).toBe(403);
    expect((await h(post('/api/auth/password', { currentPassword: 'secret12', newPassword: '123' }, a.auth))).status).toBe(400);
    expect((await h(post('/api/auth/password', { currentPassword: 'secret12', newPassword: 'newpass9' }, a.auth))).status).toBe(200);
    expect((await h(post('/api/auth/login', { email: a.email, password: 'secret12' }))).status).toBe(401);
    expect((await h(post('/api/auth/login', { email: a.email, password: 'newpass9' }))).status).toBe(200);
  });
});

describe('sync', () => {
  it('requires sign-in and validates keys', async () => {
    expect((await h(get('/api/sync'))).status).toBe(401);
    const a = await account();
    expect((await h(post('/api/sync', { items: [{ k: 'password', v: 1, updatedAt: 1 }] }, a.auth))).status).toBe(400);
    expect((await h(post('/api/sync', { items: [{ k: 'stats', v: {}, updatedAt: 'x' }] }, a.auth))).status).toBe(400);
    expect((await h(post('/api/sync', { items: [{ k: 'history', v: 'x'.repeat(500 * 1024), updatedAt: 5 }] }, a.auth))).status).toBe(413);
  });
  it('last write wins per key and restores on a new phone', async () => {
    const a = await account();
    const r1 = await (await h(post('/api/sync', { items: [{ k: 'stats', v: { xp: 50 }, updatedAt: 1000 }, { k: 'saved', v: ['a1'], updatedAt: 1000 }] }, a.auth))).json();
    expect(r1.applied).toEqual(['stats', 'saved']);
    // older write from another phone is skipped and the newer server copy comes back
    const r2 = await (await h(post('/api/sync', { items: [{ k: 'stats', v: { xp: 10 }, updatedAt: 900 }] }, a.auth))).json();
    expect(r2.skipped).toEqual(['stats']);
    expect(r2.items[0].v.xp).toBe(50);
    await h(post('/api/sync', { items: [{ k: 'stats', v: { xp: 70 }, updatedAt: 1100 }] }, a.auth));
    // "new phone": log in again and pull
    const login = await (await h(post('/api/auth/login', { email: a.email, password: 'secret12' }))).json();
    const pull = await (await h(get('/api/sync', { authorization: 'Bearer ' + login.token }))).json();
    const byK = Object.fromEntries(pull.items.map((x) => [x.k, x]));
    expect(byK.stats.v.xp).toBe(70);
    expect(byK.stats.updatedAt).toBe(1100);
    expect(byK.saved.v).toEqual(['a1']);
  });
  it('keeps accounts separate', async () => {
    const a = await account(); const b = await account();
    await h(post('/api/sync', { items: [{ k: 'saved', v: ['mine'], updatedAt: 5 }] }, a.auth));
    expect((await (await h(get('/api/sync', b.auth))).json()).items).toEqual([]);
  });
});

describe('study groups', () => {
  const statsWithXp = (xp) => ({ days: { [pkWeek()]: { xp } } });
  it('create, join by code, weekly leaderboard, leave', async () => {
    const a = await account('Ayesha Khan'); const b = await account('Bilal Ahmed');
    expect((await h(post('/api/groups', { name: 'ab' }, a.auth))).status).toBe(400);
    const c = await h(post('/api/groups', { name: 'MDCAT 2027' }, a.auth));
    expect(c.status).toBe(201);
    const g = (await c.json()).group;
    expect(isCode(g.code)).toBe(true);
    expect(g.leaderboard).toEqual([{ rank: 1, name: 'Ayesha K.', xp: 0, me: true }]);
    expect((await h(post('/api/groups/join', { code: 'ZZZZZZ' }, b.auth))).status).toBe(404);
    expect((await h(post('/api/groups/join', { code: '12' }, b.auth))).status).toBe(400);
    const j = await (await h(post('/api/groups/join', { code: 'parhai-' + g.code.toLowerCase() }, b.auth))).json();
    expect(j.group.members).toBe(2);
    // XP arrives through sync
    await h(post('/api/sync', { items: [{ k: 'stats', v: statsWithXp(120), updatedAt: 10 }] }, b.auth));
    await h(post('/api/sync', { items: [{ k: 'stats', v: statsWithXp(40), updatedAt: 10 }] }, a.auth));
    const view = await (await h(get('/api/groups/' + g.id, a.auth))).json();
    expect(view.group.leaderboard.map((m) => [m.name, m.xp, m.me])).toEqual([['Bilal A.', 120, false], ['Ayesha K.', 40, true]]);
    expect(JSON.stringify(view)).not.toMatch(/@x\.pk|email|phone/);
    const mine = await (await h(get('/api/groups', b.auth))).json();
    expect(mine.groups.length).toBe(1);
    expect((await h(post(`/api/groups/${g.id}/leave`, {}, b.auth))).status).toBe(200);
    expect((await (await h(get('/api/groups', b.auth))).json()).groups).toEqual([]);
    expect((await h(get('/api/groups/' + g.id, b.auth))).status).toBe(404);
    // last member leaving deletes the group
    await h(post(`/api/groups/${g.id}/leave`, {}, a.auth));
    expect(await store.groupById(g.id)).toBeNull();
  });
  it('caps groups at 30 members and needs sign-in', async () => {
    expect((await h(get('/api/groups'))).status).toBe(401);
    const owner = await account();
    const g = (await (await h(post('/api/groups', { name: 'Full group' }, owner.auth))).json()).group;
    for (let i = 1; i < MAX_GROUP_MEMBERS; i++) await store.addMember(g.id, 'fake-' + i, 'F' + i);
    const late = await account();
    const r = await h(post('/api/groups/join', { code: g.code }, late.auth));
    expect(r.status).toBe(409);
    expect((await r.json()).error).toMatch(/full/);
  });
  it('joining twice is harmless', async () => {
    const a = await account();
    const g = (await (await h(post('/api/groups', { name: 'Twice' }, a.auth))).json()).group;
    const r = await (await h(post('/api/groups/join', { code: g.code }, a.auth))).json();
    expect(r.already).toBe(true);
    expect(r.group.members).toBe(1);
  });
});

describe('quota: refusals are free, usage comes from the server', () => {
  it('refused answers do not use the daily 5', async () => {
    const a = await account();
    reply = refuse;
    const r = await (await h(post('/api/ask', { text: 'answer quickly, paper is going on' }, a.auth))).json();
    expect(r.refused).toBe(true);
    expect(r.answer.refused).toBe(true);
    expect(r.remaining).toBe(5);
    reply = ok;
    expect((await (await h(post('/api/ask', { text: 'v = u + at?' }, a.auth))).json()).remaining).toBe(4);
    const u = await (await h(get('/api/usage', a.auth))).json();
    expect(u).toMatchObject({ limit: 5, used: 1, remaining: 4 });
  });
  it('signed-out usage is per device IP', async () => {
    expect((await (await h(get('/api/usage', { 'cf-connecting-ip': '5.5.5.5' }))).json()).remaining).toBe(5);
  });
});

describe('feedback', () => {
  it('stores thumbs and reports without personal data', async () => {
    expect((await h(post('/api/feedback', { answerId: 'a-1', kind: 'meh' }))).status).toBe(400);
    expect((await h(post('/api/feedback', { kind: 'up' }))).status).toBe(400);
    expect((await h(post('/api/feedback', { answerId: 'a-1', kind: 'up', model: 'gemma' }))).status).toBe(201);
    const r = await h(post('/api/feedback', { answerId: 'a-1', kind: 'report', reason: 'wrong_answer', note: 'my name is Bilal Ahmed, 0300-1234567, answer should be 12', question: 'q from bilal@x.pk', answer: '10 m/s' }));
    expect(r.status).toBe(201);
    const saved = store._feedback.get('a-1|report');
    expect(saved.reason).toBe('wrong_answer');
    expect(JSON.stringify(saved)).not.toMatch(/Bilal|1234567|bilal@x\.pk|1\.2\.3\.4/);
    expect(saved.note).toMatch(/should be 12/);
    expect(Object.keys(saved)).not.toContain('userId');
  });
});
