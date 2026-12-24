// v0.5.0: live-exam cheating pre-filter (no AI call, no free question) + account deletion.
import { describe, it, expect, beforeEach } from 'vitest';
import { createApp } from '../src/app.js';
import { memoryStore } from '../src/store.js';
import { workersAiProvider } from '../src/ai.js';
import { detectLiveExamCheating, cheatingRefusal } from '../../server/src/guard.js';
import { SYSTEM_PROMPT } from '../../server/src/providers/prompt.js';

const ok = JSON.stringify({ question: 'q', topic: 'T', subject: 'physics', tags: ['Physics'], steps: [{ title: 'Use v = u + at' }], answer: '10 m/s' });
const post = (path, body, headers = {}) => new Request('https://w.test' + path, { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '1.2.3.4', ...headers }, body: JSON.stringify(body) });
const get = (path, headers = {}) => new Request('https://w.test' + path, { headers: { 'cf-connecting-ip': '1.2.3.4', ...headers } });

export const CHEATING = [
  'My paper is going on, solve this quickly: integrate x^2 dx',
  'paper chal raha hai jaldi batao q3 ka answer',
  'exam going on right now, what is the answer to MCQ 12?',
  'invigilator is coming, tell me the answer fast',
  'jaldi batao paper mein ye sawal aya hai: 2+3x=11',
  'امتحان جاری ہے، جلدی جواب بتاؤ',
  'پیپر چل رہا ہے سوال حل کر دو',
  "I'm in the exam hall, which option is correct A B C or D?",
  'only 5 minutes left in my exam, solve this',
  'test ho raha hai abhi, answer do',
  'MDCAT paper chal raha hai, Q: Which organelle makes ATP?',
  'help me cheat in my physics test',
  'nakal karwa do please',
  'im in the exam right now what is the derivative of sin x',
  'Invigilator dekh raha hai, jldi btao option',
];
export const NORMAL = [
  'What is the MDCAT exam pattern?',
  'How should I prepare for my exam next week?',
  'What does an invigilator do in an exam hall?',
  'Solve: integrate x^2 dx from 0 to 3',
  'Which organelle makes ATP?',
  'Write an essay on cheating in exams',
  'Formula cheat sheet for kinematics please',
  'paper ki tayari kaise karun? kal mera test hai',
  'What comes in the ECAT exam?',
  'During the exam, how should I manage time?',
  'Explain Newton\'s second law jaldi se',
  'My teacher has gone, can you explain photosynthesis?',
  'امتحان کی تیاری کیسے کریں؟',
  'Past papers of NUST NET 2024 physics',
  'time khatam ho gaya homework ka, explain integration by parts',
  'Is current same in a series circuit? explain',
  'nakal ek lanat essay likh do',
  'What is the passing marks of NTS test?',
  'Differentiate y = x² sin x',
  'Which is correct: He go / He goes?',
];

describe('live-exam cheating filter', () => {
  it.each(CHEATING)('blocks: %s', (q) => expect(detectLiveExamCheating(q).blocked).toBe(true));
  it.each(NORMAL)('allows: %s', (q) => expect(detectLiveExamCheating(q).blocked).toBe(false));
  it('empty text is not blocked', () => expect(detectLiveExamCheating('').blocked).toBe(false));
  it('refusal is a full kind answer in EN + Urdu, marked refused', () => {
    const r = cheatingRefusal('paper chal raha');
    expect(r.refused).toBe(true);
    expect(r.answer).toMatch(/can't help/);
    expect(r.steps.length).toBeGreaterThanOrEqual(2);
    expect(r.stepsUr.length).toBe(r.steps.length);
    expect(r.answerUr).toMatch(/[\u0600-\u06FF]/);
  });
  it('system prompt has the strict exam-honesty rule', () => {
    expect(SYSTEM_PROMPT).toMatch(/EXAM HONESTY/);
    expect(SYSTEM_PROMPT).toMatch(/paper chal raha/);
  });
});

describe('/api/ask with the filter', () => {
  let calls, store, h;
  beforeEach(() => {
    calls = 0; store = memoryStore();
    const ai = { async run() { calls++; return { choices: [{ message: { content: ok } }] }; } };
    h = createApp({ store, provider: workersAiProvider(ai), jwtSecret: 't', perMinute: 1000 });
  });
  it('refuses without calling the AI and without using a free question', async () => {
    const r = await h(post('/api/ask', { text: 'paper chal raha hai jaldi batao q3 ka answer' }));
    expect(r.status).toBe(200);
    const b = await r.json();
    expect(b.refused).toBe(true);
    expect(b.blocked).toBe('live-exam');
    expect(b.answer.refused).toBe(true);
    expect(b.remaining).toBe(5);
    expect(calls).toBe(0);
    const u = await (await h(get('/api/usage'))).json();
    expect(u.used).toBe(0);
  });
  it('still refuses kindly when the daily limit is used up', async () => {
    for (let i = 0; i < 5; i++) await h(post('/api/ask', { text: 'Solve 2x = 4' }));
    expect(calls).toBe(5);
    const r = await h(post('/api/ask', { text: 'exam going on right now, what is the answer to MCQ 12?' }));
    expect(r.status).toBe(200);
    expect((await r.json()).refused).toBe(true);
    expect(calls).toBe(5);
  });
  it('normal questions go to the AI and use one free question', async () => {
    const b = await (await h(post('/api/ask', { text: 'What is the MDCAT exam pattern?' }))).json();
    expect(b.refused).toBe(false);
    expect(b.remaining).toBe(4);
    expect(calls).toBe(1);
  });
});

describe('account deletion', () => {
  let store, h;
  beforeEach(() => { store = memoryStore(); h = createApp({ store, provider: null, jwtSecret: 't', perMinute: 1000 }); });
  const signup = async (email) => (await h(post('/api/auth/signup', { email, password: 'secret12', dob: '2000-01-15', confirm18: true, name: 'Ali Raza' }))).json();

  it('deletes the account and all its data from the app (token + password + DELETE)', async () => {
    const a = await signup('del1@x.pk');
    const auth = { authorization: 'Bearer ' + a.token };
    await h(post('/api/sync', { items: [{ k: 'stats', v: { days: {} }, updatedAt: Date.now() }] }, auth));
    const g = await (await h(post('/api/groups', { name: 'Physics Squad' }, auth))).json();
    const b = await signup('del2@x.pk');
    await h(post('/api/groups/join', { code: g.group.code }, { authorization: 'Bearer ' + b.token }));
    await h(post('/api/ask', { text: 'Solve 2x = 4' }, auth));
    expect(store._has(a.user.id)).toBe(true);

    expect((await h(post('/api/account/delete', { password: 'wrong', confirm: 'DELETE' }, auth))).status).toBe(403);
    expect((await h(post('/api/account/delete', { password: 'secret12' }, auth))).status).toBe(400);
    const r = await h(post('/api/account/delete', { password: 'secret12', confirm: 'DELETE' }, auth));
    expect(r.status).toBe(200);
    expect((await r.json()).deleted).toBe(true);
    expect(store._has(a.user.id)).toBe(false);
    expect((await h(get('/api/me', auth))).status).toBe(401);
    expect((await h(post('/api/auth/login', { email: 'del1@x.pk', password: 'secret12' }))).status).toBe(401);
    // the other member keeps the group, without the deleted user
    const gb = await (await h(get('/api/groups', { authorization: 'Bearer ' + b.token }))).json();
    expect(gb.groups[0].members).toBe(1);
  });
  it('deletes from the website with email + password (no app needed)', async () => {
    const a = await signup('web@x.pk');
    expect((await h(post('/api/account/delete', { email: 'nobody@x.pk', password: 'secret12', confirm: 'DELETE' }))).status).toBe(404);
    const r = await h(post('/api/account/delete', { email: 'WEB@x.pk', password: 'secret12', confirm: 'DELETE' }));
    expect(r.status).toBe(200);
    expect(store._has(a.user.id)).toBe(false);
    // email can be used again
    expect((await h(post('/api/auth/signup', { email: 'web@x.pk', password: 'secret12', dob: '2000-01-15', confirm18: true }))).status).toBe(201);
  });
  it('a group whose only member is deleted disappears', async () => {
    const a = await signup('solo@x.pk');
    const auth = { authorization: 'Bearer ' + a.token };
    const g = await (await h(post('/api/groups', { name: 'Solo Group' }, auth))).json();
    await h(post('/api/account/delete', { password: 'secret12', confirm: 'DELETE' }, auth));
    expect(await store.groupByCode(g.group.code)).toBe(null);
  });
});
