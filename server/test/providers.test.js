import { describe, it, expect } from 'vitest';
import { createProvider } from '../src/providers/index.js';
import { parseAnswer } from '../src/providers/prompt.js';
import { redact } from '../src/redact.js';

const fakeFetch = (body) => async (url, init) => { fakeFetch.last = { url, init: { ...init, body: JSON.parse(init.body) } }; return { ok: true, json: async () => body, text: async () => '' }; };
const ans = JSON.stringify({ question: 'Q', topic: 'Physics', subject: 'physics', tags: ['Physics', 'Motion'], steps: [{ title: 'a = Δv/t', math: 'a = 20/5' }], answer: '4 m/s²' });

describe('provider switch', () => {
  it('defaults to mock', () => { expect(createProvider({}).name).toBe('mock'); });
  it('needs keys for real providers', () => {
    expect(() => createProvider({ AI_PROVIDER: 'gemini' })).toThrow(/GEMINI_API_KEY/);
    expect(() => createProvider({ AI_PROVIDER: 'groq' })).toThrow(/GROQ_API_KEY/);
    expect(() => createProvider({ AI_PROVIDER: 'cloudflare' })).toThrow(/CLOUDFLARE/);
  });
  it('gemini sends text + inline image and parses JSON', async () => {
    const f = fakeFetch({ candidates: [{ content: { parts: [{ text: ans }] } }] });
    const p = createProvider({ AI_PROVIDER: 'gemini', GEMINI_API_KEY: 'k' }, f);
    const a = await p.ask({ text: 'car 0-20 m/s in 5 s', imageBase64: 'aGk=' });
    expect(a.answer).toBe('4 m/s²');
    expect(a.provider).toBe('gemini');
    expect(fakeFetch.last.url).toContain('gemini-2.5-flash-lite:generateContent');
    expect(fakeFetch.last.init.body.contents[0].parts[1].inline_data.data).toBe('aGk=');
  });
  it('groq uses the vision model for photos', async () => {
    const f = fakeFetch({ choices: [{ message: { content: ans } }] });
    const p = createProvider({ AI_PROVIDER: 'groq', GROQ_API_KEY: 'k' }, f);
    const a = await p.ask({ imageBase64: 'aGk=' });
    expect(a.provider).toBe('groq');
    expect(fakeFetch.last.init.body.model).toContain('scout');
  });
  it('cloudflare answers text', async () => {
    const f = fakeFetch({ result: { response: ans } });
    const p = createProvider({ AI_PROVIDER: 'cloudflare', CLOUDFLARE_ACCOUNT_ID: 'a', CLOUDFLARE_API_TOKEN: 't' }, f);
    expect((await p.ask({ text: 'x' })).answer).toBe('4 m/s²');
  });
});

describe('parseAnswer', () => {
  it('handles code fences', () => { expect(parseAnswer('```json\n' + ans + '\n```').topic).toBe('Physics'); });
  it('wraps plain text', () => { const a = parseAnswer('just text', 'q'); expect(a.steps[0].text).toBe('just text'); });
});

describe('redact', () => {
  it('removes phones, emails, CNIC and names', () => {
    const out = redact('mera naam Bilal Ahmed hai, +92 300 1234567, bilal@x.pk, 35202-1234567-3', ['Bilal Ahmed']);
    expect(out).not.toMatch(/Bilal|1234567|bilal@x\.pk/);
  });
  it('keeps maths intact', () => { expect(redact('Differentiate y = x² sin x')).toBe('Differentiate y = x² sin x'); });
});

describe('parseAnswer repairs', () => {
  it('fixes a missing closing quote from the model', () => {
    const a = parseAnswer('{"question":"q","steps":[{"title":"t","text":"x"}],"answer":"I can\'t help with that","checkUr":"N/A}');
    expect(a.answer).toBe("I can't help with that");
  });
});
