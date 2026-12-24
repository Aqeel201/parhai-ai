// Spaced repetition (a small SM-2 variant) for flashcards: Again / Hard / Good / Easy.
export type Rating = 0 | 1 | 2 | 3; // 0 Again, 1 Hard, 2 Good, 3 Easy
export const RATING_LABELS = ['Again', 'Hard', 'Good', 'Easy'] as const;
export type SrsCard = { ease: number; interval: number; reps: number; lapses: number; due: number; last?: Rating; seen: number };

const MIN = 60 * 1000;
const DAY = 24 * 60 * MIN;
export const MIN_EASE = 1.3;
export const START_EASE = 2.5;

export function newCard(now = Date.now()): SrsCard {
  return { ease: START_EASE, interval: 0, reps: 0, lapses: 0, due: now, seen: 0 };
}

/** Next state of a card after the student rates it. `interval` is in days (0 = learning step). */
export function review(card: SrsCard | undefined, rating: Rating, now = Date.now()): SrsCard {
  const c = card ?? newCard(now);
  let { ease, interval, reps, lapses } = c;
  let dueIn: number;
  if (rating === 0) {
    lapses = reps > 0 ? lapses + 1 : lapses;
    reps = 0; interval = 0; ease = Math.max(MIN_EASE, ease - 0.2); dueIn = 1 * MIN;
  } else if (rating === 1) {
    ease = Math.max(MIN_EASE, ease - 0.15);
    if (reps === 0) { interval = 0; dueIn = 10 * MIN; }
    else { interval = Math.max(1, round1(interval * 1.2)); dueIn = interval * DAY; reps += 1; }
  } else if (rating === 2) {
    interval = reps === 0 ? 1 : reps === 1 ? 3 : Math.max(interval + 1, round1(interval * ease));
    reps += 1; dueIn = interval * DAY;
  } else {
    ease = ease + 0.15;
    interval = reps === 0 ? 4 : Math.max(interval + 1, round1(interval * ease * 1.3));
    reps += 1; dueIn = interval * DAY;
  }
  return { ease: round2(ease), interval, reps, lapses, due: now + dueIn, last: rating, seen: c.seen + 1 };
}

/** Human label for when a card would come back after each rating, e.g. "1 min", "4 days". */
export function previewLabels(card: SrsCard | undefined, now = Date.now()): string[] {
  return ([0, 1, 2, 3] as Rating[]).map((r) => formatGap(review(card, r, now).due - now));
}
export function formatGap(ms: number): string {
  if (ms < 60 * MIN) { const m = Math.max(1, Math.round(ms / MIN)); return `${m} min`; }
  if (ms < DAY) { const h = Math.round(ms / (60 * MIN)); return `${h} hr`; }
  const d = Math.round(ms / DAY);
  if (d < 31) return d === 1 ? '1 day' : `${d} days`;
  const mo = Math.round(d / 30); return mo === 1 ? '1 month' : `${mo} months`;
}
/** A card counts as mastered once it has graduated to an interval of at least one day. */
export const isMastered = (c?: SrsCard) => !!c && c.interval >= 1;
export const isDue = (c: SrsCard | undefined, now = Date.now()) => !c || c.due <= now;

/** Review order for a deck: due/overdue cards first (oldest due first), then new cards, then the rest by due time. */
export function reviewOrder<T extends { id: string }>(cards: T[], states: Record<string, SrsCard | undefined>, now = Date.now()): T[] {
  const rank = (card: T) => {
    const s = states[card.id];
    if (!s) return [1, 0];
    if (s.due <= now) return [0, s.due];
    return [2, s.due];
  };
  return cards
    .map((card, i) => ({ card, i, r: rank(card) }))
    .sort((a, b) => a.r[0] - b.r[0] || a.r[1] - b.r[1] || a.i - b.i)
    .map((x) => x.card);
}
export function deckSummary(ids: string[], states: Record<string, SrsCard | undefined>, now = Date.now()) {
  let mastered = 0, due = 0, fresh = 0;
  for (const id of ids) {
    const s = states[id];
    if (!s) { fresh++; continue; }
    if (isMastered(s)) mastered++;
    if (s.due <= now) due++;
  }
  return { total: ids.length, mastered, due, fresh, pct: ids.length ? Math.round((mastered / ids.length) * 100) : 0 };
}
const round1 = (x: number) => Math.round(x * 10) / 10;
const round2 = (x: number) => Math.round(x * 100) / 100;
