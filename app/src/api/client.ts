// API client: talks to the Parhai AI server when EXPO_PUBLIC_API_URL is set, otherwise
// (or when the server cannot be reached) it answers from the local mock layer.
import * as mock from '@/data/mock';
import { buildQuiz, deckById, deckBank } from '@/data/bank';
import type { Answer, Deck, Lang, Progress, Quiz, Subject, User } from '@/data/types';
import type { SyncItem } from '@/logic/sync';

export type AskResult = { answer: Answer; remaining?: number; refused?: boolean; fallback?: boolean; limit?: number; blocked?: string };
export type GroupMember = { rank: number; name: string; xp: number; me: boolean };
export type StudyGroup = { id: string; code: string; name: string; week: string; isOwner: boolean; members: number; max: number; leaderboard: GroupMember[] };
export type FeedbackInput = { answerId: string; kind: 'up' | 'down' | 'report'; reason?: 'wrong_answer' | 'wrong_steps' | 'unclear' | 'other'; note?: string; question?: string; answer?: string; topic?: string; subject?: string; model?: string };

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
    if (!res.ok) throw new ApiError(body?.error || `HTTP ${res.status}`, res.status, body?.code);
    return body as T;
  } catch (e: any) {
    if (e?.name === 'AbortError') throw new ApiError('The answer is taking too long. Please try again.', 0, 'timeout');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
export class ApiError extends Error { constructor(msg: string, public status = 0, public code?: string) { super(msg); } }
/** Signed in to a real server account (sync, groups and password change need this). */
export const hasServerSession = () => !isMockMode() && !!token && token !== 'mock-token';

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
    return api.askFull(input).then((r) => r.answer);
  },
  /** Like ask, plus the server's count of free questions left and whether the answer was refused. */
  async askFull(input: { text?: string; imageBase64?: string; lang?: Lang; subject?: string }): Promise<AskResult> {
    return withFallback<AskResult>(
      () => call<AskResult>('/api/ask', { method: 'POST', body: JSON.stringify(input) }, 60000),
      () => {
        if (input.text) return { answer: mock.mockAnswerFor(input.text), fallback: true };
        // Offline mode cannot read photos: show a worked example and say so.
        const a = mock.mockAnswerFor('Differentiate y = x² sin x');
        return { answer: { ...a, question: 'Scanned question (offline demo)', tags: [a.tags[0], 'Sample answer · offline'], sampleOf: a.question }, fallback: true };
      },
    ).then(async (r) => { if (isMockMode()) await delay(700); return r; });
  },
  // Quizzes and flashcards always come from the offline content bank on the phone (works without internet).
  quiz: async (topic: string, opts?: { seed?: string; exam?: string }): Promise<Quiz> => buildQuiz(topic, opts),
  flashcards: async (deck: string): Promise<Deck> => deckById(deck) ?? deckBank[0],
  /** Free questions left today according to the server (null when offline / demo mode). */
  async usage(): Promise<{ limit: number; used: number; remaining: number; day: string } | null> {
    if (isMockMode()) return null;
    try { return await call('/api/usage'); } catch { return null; }
  },
  changePassword: (currentPassword: string, newPassword: string) =>
    call<{ ok: true }>('/api/auth/password', { method: 'POST', body: JSON.stringify({ currentPassword, newPassword }) }),
  syncPull: () => call<{ items: SyncItem[]; serverTime: number }>('/api/sync'),
  syncPush: (items: SyncItem[]) => call<{ applied: string[]; skipped: string[]; items: SyncItem[] }>('/api/sync', { method: 'POST', body: JSON.stringify({ items }) }, 30000),
  groups: () => call<{ groups: StudyGroup[]; week: string }>('/api/groups').then((r) => r.groups),
  group: (id: string) => call<{ group: StudyGroup }>(`/api/groups/${encodeURIComponent(id)}`).then((r) => r.group),
  createGroup: (name: string) => call<{ group: StudyGroup }>('/api/groups', { method: 'POST', body: JSON.stringify({ name }) }).then((r) => r.group),
  joinGroup: (code: string) => call<{ group: StudyGroup; already?: boolean }>('/api/groups/join', { method: 'POST', body: JSON.stringify({ code }) }),
  leaveGroup: (id: string) => call<{ ok: true }>(`/api/groups/${encodeURIComponent(id)}/leave`, { method: 'POST', body: '{}' }),
  /** Deletes the account and all its server data (signed in; password + "DELETE" to confirm). */
  deleteAccount: (password: string) =>
    call<{ ok: true; deleted: true }>('/api/account/delete', { method: 'POST', body: JSON.stringify({ password, confirm: 'DELETE' }) }, 30000),
  /** Thumbs up/down or "report wrong answer". Never sends name, email or account id. Silent when offline. */
  async feedback(f: FeedbackInput): Promise<boolean> {
    if (isMockMode()) return false;
    try { await fetch(API_URL + '/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) }).then((r) => { if (!r.ok) throw new Error(String(r.status)); }); return true; } catch { return false; }
  },
  progress: (): Promise<Progress> => withFallback(() => call<{ progress: Progress }>('/api/progress').then((r) => r.progress), () => mock.progress),
};

function nameFromEmail(email: string) {
  const base = (email.split('@')[0] || 'Student').split(/[._-]/).filter(Boolean);
  return base.map((p) => p[0].toUpperCase() + p.slice(1)).join(' ') || 'Student';
}
