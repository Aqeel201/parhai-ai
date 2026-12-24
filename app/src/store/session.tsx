import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Answer, Lang, User } from '@/data/types';
import { answers, FREE_DAILY } from '@/data/mock';
import { setToken } from '@/api/client';

type Prefs = { level: string; exam: string; subjects: string[]; lang: Lang; hints: boolean; reminder: string };
type State = {
  ready: boolean; onboarded: boolean; user: User | null; token: string | null; prefs: Prefs;
  freeLeft: number; saved: string[]; history: Answer[];
};
type Ctx = State & {
  finishOnboarding: () => void;
  signIn: (token: string, user: User) => void;
  signOut: () => void;
  setPrefs: (p: Partial<Prefs>) => void;
  consumeQuestion: () => boolean;
  addHistory: (a: Answer) => void;
  toggleSave: (id: string) => void;
  goPro: () => void;
  getAnswer: (id: string) => Answer | undefined;
};
const KEY = 'parhai-ai/session/v1';
const defaultPrefs: Prefs = { level: 'entry', exam: 'MDCAT', subjects: ['biology', 'chemistry', 'physics'], lang: 'en', hints: true, reminder: '7:00 PM' };
const initial: State = { ready: false, onboarded: false, user: null, token: null, prefs: defaultPrefs, freeLeft: 3, saved: [], history: [] };
const SessionCtx = createContext<Ctx | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const saved = raw ? (JSON.parse(raw) as Partial<State>) : {};
        if (saved.token) setToken(saved.token);
        setS({ ...initial, ...saved, prefs: { ...defaultPrefs, ...(saved.prefs || {}) }, ready: true });
      })
      .catch(() => setS({ ...initial, ready: true }));
  }, []);
  useEffect(() => {
    if (!s.ready) return;
    const { ready, ...persist } = s;
    AsyncStorage.setItem(KEY, JSON.stringify(persist)).catch(() => {});
  }, [s]);

  const value = useMemo<Ctx>(() => ({
    ...s,
    finishOnboarding: () => setS((p) => ({ ...p, onboarded: true })),
    signIn: (token, user) => { setToken(token); setS((p) => ({ ...p, token, user, onboarded: true })); },
    signOut: () => { setToken(null); setS((p) => ({ ...p, token: null, user: null })); },
    setPrefs: (pr) => setS((p) => ({ ...p, prefs: { ...p.prefs, ...pr } })),
    consumeQuestion: () => {
      if (s.user?.plan === 'pro') return true;
      if (s.freeLeft <= 0) return false;
      setS((p) => ({ ...p, freeLeft: Math.max(0, p.freeLeft - 1) }));
      return true;
    },
    addHistory: (a) => setS((p) => ({ ...p, history: [a, ...p.history.filter((h) => h.id !== a.id)].slice(0, 30) })),
    toggleSave: (id) => setS((p) => ({ ...p, saved: p.saved.includes(id) ? p.saved.filter((x) => x !== id) : [...p.saved, id] })),
    goPro: () => setS((p) => ({ ...p, user: p.user ? { ...p.user, plan: 'pro' } : p.user })),
    getAnswer: (id) => s.history.find((h) => h.id === id) ?? answers[id],
  }), [s]);
  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}
export function useSession() {
  const c = useContext(SessionCtx);
  if (!c) throw new Error('useSession outside SessionProvider');
  return c;
}
export const FREE_LIMIT = FREE_DAILY;
