// App state kept on the phone with AsyncStorage: account/profile, setup choices, question history,
// saved answers and study stats (free-question counter, streak, quiz scores, flashcard SRS).
import { createContext, ReactNode, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Answer, Lang, User } from '@/data/types';
import { answers, FREE_DAILY } from '@/data/mock';
import { setToken } from '@/api/client';
import { consumeFree, emptyStats, freeLeft as freeLeftOf, liveStreak, recordCardReview, recordQuestion, recordQuiz as recordQuizStats, type Answered, type QuizResult, type Stats } from '@/logic/stats';
import { review, type Rating, type SrsCard } from '@/logic/srs';
import { msUntilPktMidnight } from '@/logic/day';

export type Prefs = { level: string; exam: string; subjects: string[]; lang: Lang; hints: boolean; reminder: string };
type State = {
  ready: boolean; onboarded: boolean; user: User | null; token: string | null; prefs: Prefs;
  saved: string[]; history: Answer[]; stats: Stats;
};
type Ctx = Omit<State, 'stats'> & {
  stats: Stats; now: number; freeLeft: number; streak: number;
  finishOnboarding: () => void;
  signIn: (token: string, user: User) => void;
  signOut: () => void;
  updateUser: (u: Partial<User>) => void;
  setPrefs: (p: Partial<Prefs>) => void;
  /** Uses one free question for today (always true on Pro). False when today's 5 are used up. */
  consumeQuestion: () => boolean;
  addHistory: (a: Answer) => void;
  clearHistory: () => void;
  toggleSave: (id: string) => void;
  goPro: () => void;
  getAnswer: (id: string) => Answer | undefined;
  recordQuiz: (meta: { topic: string; title: string; secs: number }, answers: Answered[]) => QuizResult;
  reviewCard: (cardId: string, rating: Rating) => SrsCard;
  resetStats: () => void;
  refresh: () => void;
};
export const STORAGE_KEY = 'parhai-ai/session/v1';
const defaultPrefs: Prefs = { level: 'entry', exam: 'MDCAT', subjects: ['biology', 'chemistry', 'physics'], lang: 'en', hints: true, reminder: '7:00 PM' };
const initial: State = { ready: false, onboarded: false, user: null, token: null, prefs: defaultPrefs, saved: [], history: [], stats: emptyStats() };
const SessionCtx = createContext<Ctx | null>(null);

/** Merge what was saved on the phone (any older version) with today's defaults. */
export function hydrate(raw: string | null): State {
  let saved: Partial<State> & Record<string, unknown> = {};
  try { saved = raw ? JSON.parse(raw) : {}; } catch { saved = {}; }
  const st = (saved.stats || {}) as Partial<Stats>;
  const base = emptyStats();
  return {
    ...initial,
    onboarded: !!saved.onboarded, user: (saved.user as User) ?? null, token: (saved.token as string) ?? null,
    prefs: { ...defaultPrefs, ...(saved.prefs || {}) },
    saved: Array.isArray(saved.saved) ? saved.saved : [],
    history: Array.isArray(saved.history) ? saved.history : [],
    stats: { ...base, ...st, daily: { ...base.daily, ...(st.daily || {}) }, streak: { ...base.streak, ...(st.streak || {}) } },
    ready: true,
  };
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [now, setNow] = useState(Date.now());
  const ref = useRef(s); ref.current = s;

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => { const h = hydrate(raw); if (h.token) setToken(h.token); setS(h); })
      .catch(() => setS({ ...initial, ready: true }));
  }, []);
  useEffect(() => {
    if (!s.ready) return;
    const { ready, ...persist } = s;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(persist)).catch(() => {});
  }, [s]);
  // Re-read the clock when the app comes back and right after midnight PKT, so the counter resets on time.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') setNow(Date.now()); });
    let t: ReturnType<typeof setTimeout>;
    const arm = () => { t = setTimeout(() => { setNow(Date.now()); arm(); }, Math.min(msUntilPktMidnight() + 1000, 60 * 60 * 1000)); };
    arm();
    return () => { sub.remove(); clearTimeout(t); };
  }, []);

  const value = useMemo<Ctx>(() => {
    const isPro = s.user?.plan === 'pro';
    return {
      ...s, now,
      freeLeft: isPro ? FREE_DAILY : freeLeftOf(s.stats, now, FREE_DAILY),
      streak: liveStreak(s.stats, now),
      finishOnboarding: () => setS((p) => ({ ...p, onboarded: true })),
      signIn: (token, user) => { setToken(token); setS((p) => ({ ...p, token, user, onboarded: true })); },
      signOut: () => { setToken(null); setS((p) => ({ ...p, token: null, user: null })); },
      updateUser: (u) => setS((p) => ({ ...p, user: p.user ? { ...p.user, ...u } : p.user })),
      setPrefs: (pr) => setS((p) => ({ ...p, prefs: { ...p.prefs, ...pr } })),
      consumeQuestion: () => {
        const cur = ref.current;
        if (cur.user?.plan === 'pro') return true;
        const next = consumeFree(cur.stats, Date.now(), FREE_DAILY);
        if (!next) { setNow(Date.now()); return false; }
        ref.current = { ...cur, stats: next };
        setS((p) => ({ ...p, stats: consumeFree(p.stats, Date.now(), FREE_DAILY) ?? p.stats }));
        return true;
      },
      addHistory: (a) => setS((p) => ({
        ...p,
        history: [a, ...p.history.filter((h) => h.id !== a.id)].slice(0, 100),
        stats: recordQuestion(p.stats, a.subject || 'general'),
      })),
      clearHistory: () => setS((p) => ({ ...p, history: [], saved: [] })),
      toggleSave: (id) => setS((p) => ({ ...p, saved: p.saved.includes(id) ? p.saved.filter((x) => x !== id) : [...p.saved, id] })),
      goPro: () => setS((p) => ({ ...p, user: p.user ? { ...p.user, plan: 'pro' } : p.user })),
      getAnswer: (id) => s.history.find((h) => h.id === id) ?? answers[id],
      recordQuiz: (meta, ans) => {
        const out = recordQuizStats(ref.current.stats, meta, ans);
        ref.current = { ...ref.current, stats: out.stats };
        setS((p) => ({ ...p, stats: recordQuizStats(p.stats, meta, ans, out.result.at).stats }));
        return out.result;
      },
      reviewCard: (cardId, rating) => {
        const t = Date.now();
        const next = review(ref.current.stats.srs[cardId], rating, t);
        ref.current = { ...ref.current, stats: recordCardReview(ref.current.stats, cardId, next, t) };
        setS((p) => ({ ...p, stats: recordCardReview(p.stats, cardId, next, t) }));
        return next;
      },
      resetStats: () => setS((p) => ({ ...p, stats: emptyStats() })),
      refresh: () => setNow(Date.now()),
    };
  }, [s, now]);
  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}
export function useSession() {
  const c = useContext(SessionCtx);
  if (!c) throw new Error('useSession outside SessionProvider');
  return c;
}
export const FREE_LIMIT = FREE_DAILY;
