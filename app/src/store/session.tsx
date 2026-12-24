// App state kept on the phone with AsyncStorage: account/profile, setup choices, question history,
// saved answers and study stats (free-question counter, streak, quiz scores, flashcard SRS).
import { createContext, ReactNode, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Answer, Lang, User } from '@/data/types';
import { answers, FREE_DAILY } from '@/data/mock';
import { api, hasServerSession, isMockMode, setToken } from '@/api/client';
import { consumeFree, emptyStats, freeLeft as freeLeftOf, liveStreak, normalizeStats, recordCardReview, recordQuestion, recordQuiz as recordQuizStats, weekXp, type Answered, type QuizResult, type Stats } from '@/logic/stats';
import { review, type Rating, type SrsCard } from '@/logic/srs';
import { dayKey, msUntilPktMidnight } from '@/logic/day';
import { afterPush, claimForUser, emptyMeta, isRealToken, markDirty, mergeRemote, normalizeMeta, pushItems, remainingToday, SYNC_KEYS, uploadAll, type SyncKey, type SyncMeta } from '@/logic/sync';

export type Prefs = { level: string; exam: string; subjects: string[]; lang: Lang; hints: boolean; reminder: string };
type State = {
  ready: boolean; onboarded: boolean; user: User | null; token: string | null; prefs: Prefs;
  saved: string[]; history: Answer[]; stats: Stats;
  sync: SyncMeta; serverLeft: { day: string; n: number } | null;
};
export type SyncStatus = 'off' | 'idle' | 'syncing' | 'offline';
type Ctx = Omit<State, 'stats'> & {
  stats: Stats; now: number; freeLeft: number; streak: number; weekXp: number; syncStatus: SyncStatus;
  finishOnboarding: () => void;
  /** upload: true = "create account with my saved details" (everything on this phone goes up). */
  signIn: (token: string, user: User, opts?: { upload?: boolean }) => void;
  /** After an answer: count it against today's free questions (server count when live; refusals are free). */
  noteAsked: (r: { remaining?: number; refused?: boolean; fallback?: boolean }) => void;
  /** Free questions left right now (false = show the paywall). */
  canAsk: () => boolean;
  refreshUsage: () => void;
  syncNow: () => Promise<void>;
  signOut: () => void;
  /** After account deletion: removes everything this app saved on the phone. */
  wipeAll: () => Promise<void>;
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
const initial: State = { ready: false, onboarded: false, user: null, token: null, prefs: defaultPrefs, saved: [], history: [], stats: emptyStats(), sync: emptyMeta(), serverLeft: null };
const SessionCtx = createContext<Ctx | null>(null);

/** Merge what was saved on the phone (any older version) with today's defaults. */
export function hydrate(raw: string | null): State {
  let saved: Partial<State> & Record<string, unknown> = {};
  try { saved = raw ? JSON.parse(raw) : {}; } catch { saved = {}; }
  return {
    ...initial,
    onboarded: !!saved.onboarded, user: (saved.user as User) ?? null, token: (saved.token as string) ?? null,
    prefs: { ...defaultPrefs, ...(saved.prefs || {}) },
    saved: Array.isArray(saved.saved) ? saved.saved : [],
    history: Array.isArray(saved.history) ? saved.history : [],
    stats: normalizeStats(saved.stats),
    sync: normalizeMeta(saved.sync),
    serverLeft: saved.serverLeft && typeof saved.serverLeft === 'object' ? (saved.serverLeft as State['serverLeft']) : null,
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
    const { ready, ...persist } = s; // sync.dirty (the offline queue) is saved with everything else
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

  // ---------- account sync ----------
  // Any change to a synced key (not coming from the server) is stamped and queued for upload.
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('off');
  const prev = useRef<Record<SyncKey, unknown> | null>(null);
  const fromServer = useRef(false);
  useEffect(() => {
    if (!s.ready) return;
    const cur: Record<SyncKey, unknown> = { stats: s.stats, saved: s.saved, history: s.history, prefs: s.prefs };
    const old = prev.current; prev.current = cur;
    if (!old) return;
    if (fromServer.current) { fromServer.current = false; return; }
    const changed = SYNC_KEYS.filter((k) => old[k] !== cur[k]);
    if (changed.length) setS((p) => ({ ...p, sync: markDirty(p.sync, changed) }));
  }, [s.ready, s.stats, s.saved, s.history, s.prefs]);

  const applyRemote = (apply: Partial<Record<SyncKey, unknown>>, meta: SyncMeta) => {
    const keys = Object.keys(apply) as SyncKey[];
    if (keys.length) fromServer.current = true;
    setS((p) => ({
      ...p, sync: meta,
      ...(apply.stats !== undefined ? { stats: normalizeStats(apply.stats) } : {}),
      ...(Array.isArray(apply.saved) ? { saved: apply.saved as string[] } : {}),
      ...(Array.isArray(apply.history) ? { history: (apply.history as Answer[]).slice(0, 100) } : {}),
      ...(apply.prefs && typeof apply.prefs === 'object' ? { prefs: { ...defaultPrefs, ...(apply.prefs as Partial<Prefs>) } } : {}),
    }));
  };
  const busy = useRef(false);
  const pulled = useRef<string | null>(null);
  const syncNow = async () => {
    const cur = ref.current;
    if (!cur.ready || !isRealToken(cur.token) || !hasServerSession() || busy.current) { if (!isRealToken(cur.token) || isMockMode()) setSyncStatus('off'); return; }
    busy.current = true; setSyncStatus('syncing');
    try {
      if (pulled.current !== cur.token) {
        const { items } = await api.syncPull();
        const c = ref.current;
        const { apply, meta } = mergeRemote({ ...c.sync, owner: c.sync.owner ?? c.user?.id ?? null }, items, { stats: c.stats.questions > 0 || c.stats.xp > 0 || c.stats.quizzes.length > 0, saved: c.saved.length > 0, history: c.history.length > 0 });
        applyRemote(apply, meta);
        ref.current = { ...ref.current, sync: meta };
        pulled.current = cur.token;
      }
      const c = ref.current;
      if (c.sync.dirty.length) {
        const sent = pushItems(c.sync, { stats: c.stats, saved: c.saved, history: c.history, prefs: c.prefs });
        const r = await api.syncPush(sent);
        const { apply, meta } = afterPush(ref.current.sync, sent, r.applied, r.skipped, r.items);
        applyRemote(apply, meta);
        ref.current = { ...ref.current, sync: meta };
      }
      setSyncStatus('idle');
    } catch (e: any) {
      if (e?.status === 401) setSyncStatus('off'); else setSyncStatus('offline'); // queue stays; retried later
    } finally { busy.current = false; }
  };
  // Push queued changes a few seconds after they happen, when the app comes back, and every 2 minutes.
  useEffect(() => {
    if (!s.ready || !isRealToken(s.token) || !s.sync.dirty.length) return;
    const t = setTimeout(() => { syncNow(); }, 4000);
    return () => clearTimeout(t);
  }, [s.ready, s.token, s.sync.dirty.join(',')]);
  useEffect(() => {
    if (!s.ready || !isRealToken(s.token)) { setSyncStatus('off'); return; }
    syncNow();
    const iv = setInterval(() => { if (ref.current.sync.dirty.length) syncNow(); }, 120_000);
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') { pulled.current = null; syncNow(); } });
    return () => { clearInterval(iv); sub.remove(); };
  }, [s.ready, s.token]);
  const refreshUsage = () => {
    if (!s.ready || isMockMode()) return;
    api.usage().then((u) => { if (u) setS((p) => ({ ...p, serverLeft: { day: u.day, n: u.remaining } })); });
  };
  useEffect(() => { refreshUsage(); }, [s.ready, s.token]);

  const value = useMemo<Ctx>(() => {
    const isPro = s.user?.plan === 'pro';
    const localLeft = freeLeftOf(s.stats, now, FREE_DAILY);
    const left = isPro ? FREE_DAILY : isMockMode() ? localLeft : remainingToday(localLeft, s.serverLeft, dayKey(now));
    return {
      ...s, now, syncStatus,
      freeLeft: left,
      streak: liveStreak(s.stats, now),
      weekXp: weekXp(s.stats, now),
      finishOnboarding: () => setS((p) => ({ ...p, onboarded: true })),
      signIn: (token, user, opts) => {
        setToken(token);
        pulled.current = null;
        setS((p) => {
          if (!isRealToken(token)) return { ...p, token, user, onboarded: true };
          const claim = claimForUser(p.sync, user.id);
          const meta = opts?.upload ? uploadAll(claim.meta, user.id) : claim.meta;
          if (claim.reset) { fromServer.current = true; return { ...p, token, user, onboarded: true, stats: emptyStats(), saved: [], history: [], sync: meta, serverLeft: null }; }
          return { ...p, token, user, onboarded: true, sync: meta, serverLeft: null };
        });
      },
      noteAsked: (r) => {
        if (r.refused) return;
        if (isMockMode()) { setS((p) => ({ ...p, stats: consumeFree(p.stats, Date.now(), FREE_DAILY) ?? p.stats })); return; }
        if (typeof r.remaining === 'number') setS((p) => ({ ...p, serverLeft: { day: dayKey(Date.now()), n: r.remaining as number } }));
      },
      canAsk: () => left > 0,
      refreshUsage,
      syncNow,
      signOut: () => { setToken(null); pulled.current = null; setS((p) => ({ ...p, token: null, user: null, serverLeft: null })); },
      wipeAll: async () => {
        setToken(null); pulled.current = null;
        await AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
        setS({ ...initial, ready: true, onboarded: true });
      },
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
  }, [s, now, syncStatus]);
  return <SessionCtx.Provider value={value}>{children}</SessionCtx.Provider>;
}
export function useSession() {
  const c = useContext(SessionCtx);
  if (!c) throw new Error('useSession outside SessionProvider');
  return c;
}
export const FREE_LIMIT = FREE_DAILY;
