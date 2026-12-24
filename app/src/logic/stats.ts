// Study stats kept on the phone (AsyncStorage): free-question counter, streak, quiz scores,
// per-subject accuracy and daily activity. Everything here is pure so it can be unit-tested.
import { addDays, dayKey, daysBetween, weekKeys } from './day';
import type { SrsCard } from './srs';

export const FREE_PER_DAY = 5;

export type DayLog = { minutes: number; questions: number; cards: number; quizzes: number; xp?: number };
export type QuizResult = { id: string; topic: string; title: string; correct: number; total: number; secs: number; xp: number; at: number; day: string };
export type Stats = {
  daily: { day: string; used: number };
  streak: { current: number; best: number; lastDay: string | null };
  days: Record<string, DayLog>;
  quizzes: QuizResult[];
  subjects: Record<string, { correct: number; total: number; asked: number }>;
  srs: Record<string, SrsCard>;
  xp: number;
  questions: number;
};
export const emptyStats = (): Stats => ({
  daily: { day: '', used: 0 },
  streak: { current: 0, best: 0, lastDay: null },
  days: {}, quizzes: [], subjects: {}, srs: {}, xp: 0, questions: 0,
});

// ---------- daily free-question counter (resets at midnight PKT) ----------
export function usedToday(s: Stats, now = Date.now()): number {
  return s.daily.day === dayKey(now) ? s.daily.used : 0;
}
export function freeLeft(s: Stats, now = Date.now(), limit = FREE_PER_DAY): number {
  return Math.max(0, limit - usedToday(s, now));
}
/** Tries to use one free question. Returns the new stats, or null when today's limit is reached. */
export function consumeFree(s: Stats, now = Date.now(), limit = FREE_PER_DAY): Stats | null {
  const used = usedToday(s, now);
  if (used >= limit) return null;
  return { ...s, daily: { day: dayKey(now), used: used + 1 } };
}

// ---------- streak ----------
/** Marks today as a study day and updates the streak. */
export function touchStreak(s: Stats, now = Date.now()): Stats {
  const today = dayKey(now);
  const { current, best, lastDay } = s.streak;
  if (lastDay === today) return s;
  const gap = lastDay ? daysBetween(lastDay, today) : Infinity;
  const next = gap === 1 ? current + 1 : 1;
  return { ...s, streak: { current: next, best: Math.max(best, next), lastDay: today } };
}
/** Streak to show: still alive if the student studied today or yesterday, else 0. */
export function liveStreak(s: Stats, now = Date.now()): number {
  const { current, lastDay } = s.streak;
  if (!lastDay) return 0;
  const gap = daysBetween(lastDay, dayKey(now));
  return gap <= 1 ? current : 0;
}

// ---------- activity ----------
function bumpDay(s: Stats, now: number, d: Partial<DayLog>): Stats {
  const k = dayKey(now);
  const cur = s.days[k] ?? { minutes: 0, questions: 0, cards: 0, quizzes: 0 };
  const next: DayLog = {
    minutes: round1(cur.minutes + (d.minutes ?? 0)), questions: cur.questions + (d.questions ?? 0),
    cards: cur.cards + (d.cards ?? 0), quizzes: cur.quizzes + (d.quizzes ?? 0),
    xp: (cur.xp ?? 0) + (d.xp ?? 0),
  };
  // keep ~120 days of history
  const days = { ...s.days, [k]: next };
  const keys = Object.keys(days).sort();
  for (const old of keys.slice(0, Math.max(0, keys.length - 120))) delete days[old];
  return { ...s, days };
}
export function recordQuestion(s: Stats, subject: string, now = Date.now()): Stats {
  const sub = s.subjects[subject] ?? { correct: 0, total: 0, asked: 0 };
  const next = { ...s, questions: s.questions + 1, subjects: { ...s.subjects, [subject]: { ...sub, asked: sub.asked + 1 } } };
  return touchStreak(bumpDay(next, now, { questions: 1, minutes: 2 }), now);
}
export function recordCardReview(s: Stats, cardId: string, state: SrsCard, now = Date.now()): Stats {
  const next = { ...s, srs: { ...s.srs, [cardId]: state }, xp: s.xp + 2 };
  return touchStreak(bumpDay(next, now, { cards: 1, minutes: 0.5, xp: 2 }), now);
}

// ---------- quiz scoring ----------
export type Answered = { subject: string; correct: boolean };
/** 10 XP per correct answer, +50 bonus for 80% or more, +20 for a perfect score on 10+ questions. */
export function scoreQuiz(answers: Answered[]): { correct: number; total: number; pct: number; xp: number; grade: 'A' | 'B' | 'C' | 'D' } {
  const total = answers.length;
  const correct = answers.filter((a) => a.correct).length;
  const pct = total ? Math.round((correct / total) * 100) : 0;
  let xp = correct * 10;
  if (total && pct >= 80) xp += 50;
  if (total >= 10 && correct === total) xp += 20;
  const grade = pct >= 85 ? 'A' : pct >= 70 ? 'B' : pct >= 50 ? 'C' : 'D';
  return { correct, total, pct, xp, grade };
}
export function recordQuiz(s: Stats, meta: { topic: string; title: string; secs: number }, answers: Answered[], now = Date.now()): { stats: Stats; result: QuizResult } {
  const sc = scoreQuiz(answers);
  const subjects = { ...s.subjects };
  for (const a of answers) {
    const cur = subjects[a.subject] ?? { correct: 0, total: 0, asked: 0 };
    subjects[a.subject] = { ...cur, correct: cur.correct + (a.correct ? 1 : 0), total: cur.total + 1 };
  }
  const result: QuizResult = { id: 'qz-' + now, topic: meta.topic, title: meta.title, correct: sc.correct, total: sc.total, secs: meta.secs, xp: sc.xp, at: now, day: dayKey(now) };
  let next: Stats = { ...s, subjects, xp: s.xp + sc.xp, quizzes: [result, ...s.quizzes].slice(0, 200) };
  next = bumpDay(next, now, { quizzes: 1, minutes: Math.max(1, Math.round(meta.secs / 6) / 10), xp: sc.xp });
  return { stats: touchStreak(next, now), result };
}
/** Overall quiz accuracy in percent across every answered quiz question (0 if none). */
export function accuracy(s: Stats): number {
  let c = 0, t = 0;
  for (const v of Object.values(s.subjects)) { c += v.correct; t += v.total; }
  return t ? Math.round((c / t) * 100) : 0;
}
export function bestScore(s: Stats, topic: string): QuizResult | undefined {
  return s.quizzes.filter((q) => q.topic === topic).sort((a, b) => b.correct / b.total - a.correct / a.total)[0];
}

// ---------- progress screen ----------
export function weekView(s: Stats, now = Date.now()) {
  const keys = weekKeys(now);
  return {
    active: keys.map((k) => !!s.days[k] && (s.days[k].questions + s.days[k].cards + s.days[k].quizzes) > 0),
    minutes: keys.map((k) => Math.round(s.days[k]?.minutes ?? 0)),
  };
}
/** Minutes per week for the last 7 weeks (oldest first). */
export function weeksView(s: Stats, now = Date.now()): number[] {
  const thisMonday = weekKeys(now)[0];
  return Array.from({ length: 7 }, (_, w) => {
    const start = addDays(thisMonday, -7 * (6 - w));
    let m = 0;
    for (let i = 0; i < 7; i++) m += s.days[addDays(start, i)]?.minutes ?? 0;
    return Math.round(m);
  });
}
export function totalMinutes(s: Stats): number {
  return Math.round(Object.values(s.days).reduce((a, d) => a + d.minutes, 0));
}
export function formatMinutes(m: number): string {
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h}h ${r}m` : `${h}h`;
}
export function subjectMastery(s: Stats) {
  return Object.entries(s.subjects)
    .filter(([, v]) => v.total > 0)
    .map(([id, v]) => ({ id, pct: Math.round((v.correct / v.total) * 100), total: v.total }))
    .sort((a, b) => b.total - a.total);
}
const round1 = (x: number) => Math.round(x * 10) / 10;

/** XP earned in the PKT week (Monday-Sunday) that `now` falls in; used for study-group leaderboards. */
export function weekXp(s: Stats, now = Date.now()): number {
  return weekKeys(now).reduce((a, k) => a + (s.days[k]?.xp ?? 0), 0);
}
/** Turns any saved/synced stats object (older versions, other phones) into a complete Stats. */
export function normalizeStats(x: unknown): Stats {
  const st = (x && typeof x === 'object' ? x : {}) as Partial<Stats>;
  const base = emptyStats();
  return {
    ...base, ...st,
    daily: { ...base.daily, ...(st.daily || {}) }, streak: { ...base.streak, ...(st.streak || {}) },
    days: st.days && typeof st.days === 'object' ? st.days : {}, quizzes: Array.isArray(st.quizzes) ? st.quizzes : [],
    subjects: st.subjects && typeof st.subjects === 'object' ? st.subjects : {}, srs: st.srs && typeof st.srs === 'object' ? st.srs : {},
    xp: Number(st.xp) || 0, questions: Number(st.questions) || 0,
  };
}
