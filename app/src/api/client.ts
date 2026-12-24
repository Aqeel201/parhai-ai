// API client: talks to the Parhai AI server when EXPO_PUBLIC_API_URL is set, otherwise
// (or when the server cannot be reached) it answers from the local mock layer.
import * as mock from '@/data/mock';
import { buildQuiz, deckById, deckBank } from '@/data/bank';
import type { Answer, Deck, Lang, Progress, Quiz, Subject, User } from '@/data/types';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || '').replace(/\/$/, '');
export const isMockMode = () => !API_URL;
let token: string | null = null;
export const setToken = (t: string | null) => { token = t; };

async function call<T>(path: string, init?: RequestInit, timeoutMs = 20000): Promise<T> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetch(API_URL + path, {
      ...init,
      signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(init?.headers || {}) },
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(body?.error || `HTTP ${res.status}`, res.status);
    return body as T;
  } finally {
    clearTimeout(timer);
  }
}
export class ApiError extends Error { constructor(msg: string, public status = 0) { super(msg); } }

/** Run against the server; fall back to mock data on network failure (not on 4xx answers). */
async function withFallback<T>(remote: () => Promise<T>, local: () => T): Promise<T> {
  if (isMockMode()) return local();
  try { return await remote(); } catch (e) {
    if (e instanceof ApiError && e.status >= 400 && e.status < 500) throw e;
    return local();
  }
}
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function ageFromDob(dob: string, now = new Date()): number {
  const d = new Date(dob);
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age;
}

export type AuthResult = { token: string; user: User };
export const api = {
  async signup(input: { name?: string; email: string; password: string; dob: string; confirm18: boolean }): Promise<AuthResult> {
    if (!input.confirm18) throw new ApiError('Please confirm you are 18 or older.', 400);
    if (isNaN(new Date(input.dob).getTime()) || ageFromDob(input.dob) < 18) throw new ApiError('Parhai AI is only for students aged 18 and over.', 403);
    return withFallback(
      () => call<AuthResult>('/api/auth/signup', { method: 'POST', body: JSON.stringify(input) }),
      () => ({ token: 'mock-token', user: { ...mock.demoUser, email: input.email, name: input.name || nameFromEmail(input.email), dob: input.dob } }),
    );
  },
  async login(input: { email: string; password: string }): Promise<AuthResult> {
    return withFallback(
      () => call<AuthResult>('/api/auth/login', { method: 'POST', body: JSON.stringify(input) }),
      () => ({ token: 'mock-token', user: { ...mock.demoUser, email: input.email, name: input.email.includes('ayesha') ? mock.demoUser.name : nameFromEmail(input.email) } }),
    );
  },
  subjects: (): Promise<Subject[]> => withFallback(() => call<{ subjects: Subject[] }>('/api/subjects').then((r) => r.subjects), () => mock.subjects),
  async ask(input: { text?: string; imageBase64?: string; lang?: Lang; subject?: string }): Promise<Answer> {
    return withFallback(
      () => call<{ answer: Answer }>('/api/ask', { method: 'POST', body: JSON.stringify(input) }, 45000).then((r) => r.answer),
      () => {
        if (input.text) return mock.mockAnswerFor(input.text);
        // Offline mode cannot read photos: show a worked example and say so.
        const a = mock.mockAnswerFor('Differentiate y = x² sin x');
        return { ...a, question: 'Scanned question (offline demo)', tags: [a.tags[0], 'Sample answer · offline'], sampleOf: a.question };
      },
    ).then(async (a) => { if (isMockMode()) await delay(700); return a; });
  },
  // Quizzes and flashcards always come from the offline content bank on the phone (works without internet).
  quiz: async (topic: string, opts?: { seed?: string; exam?: string }): Promise<Quiz> => buildQuiz(topic, opts),
  flashcards: async (deck: string): Promise<Deck> => deckById(deck) ?? deckBank[0],
  progress: (): Promise<Progress> => withFallback(() => call<{ progress: Progress }>('/api/progress').then((r) => r.progress), () => mock.progress),
};

function nameFromEmail(email: string) {
  const base = (email.split('@')[0] || 'Student').split(/[._-]/).filter(Boolean);
  return base.map((p) => p[0].toUpperCase() + p.slice(1)).join(' ') || 'Student';
}
