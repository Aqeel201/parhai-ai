import { describe, expect, it } from 'vitest';
import { deckSummary, formatGap, isMastered, MIN_EASE, newCard, previewLabels, review, reviewOrder } from '@/logic/srs';

const T0 = Date.UTC(2026, 11, 25, 7);
const MIN = 60e3, DAY = 86400e3;

describe('spaced repetition', () => {
  it('Again brings a card back in 1 minute and lowers ease', () => {
    const c = review(undefined, 0, T0);
    expect(c.due - T0).toBe(1 * MIN);
    expect(c.interval).toBe(0);
    expect(c.ease).toBeCloseTo(2.3);
    expect(isMastered(c)).toBe(false);
  });
  it('Hard on a new card is 10 minutes', () => {
    expect(review(undefined, 1, T0).due - T0).toBe(10 * MIN);
  });
  it('Good graduates 1 day, then 3 days, then interval × ease', () => {
    let c = review(undefined, 2, T0);
    expect(c.interval).toBe(1); expect(c.due - T0).toBe(DAY); expect(isMastered(c)).toBe(true);
    c = review(c, 2, c.due);
    expect(c.interval).toBe(3);
    c = review(c, 2, c.due);
    expect(c.interval).toBeCloseTo(7.5);
    expect(c.reps).toBe(3);
  });
  it('Easy on a new card is 4 days and raises ease', () => {
    const c = review(undefined, 3, T0);
    expect(c.interval).toBe(4);
    expect(c.ease).toBeCloseTo(2.65);
  });
  it('a lapse resets the card and counts it', () => {
    let c = review(review(undefined, 2, T0), 2, T0 + DAY);
    c = review(c, 0, T0 + 4 * DAY);
    expect(c.reps).toBe(0); expect(c.lapses).toBe(1); expect(c.interval).toBe(0);
  });
  it('ease never drops below the minimum', () => {
    let c = newCard(T0);
    for (let i = 0; i < 20; i++) c = review(c, 0, T0);
    expect(c.ease).toBe(MIN_EASE);
  });
  it('labels the four buttons for a new card', () => {
    expect(previewLabels(undefined, T0)).toEqual(['1 min', '10 min', '1 day', '4 days']);
    expect(formatGap(2 * 3600e3)).toBe('2 hr');
    expect(formatGap(60 * DAY)).toBe('2 months');
  });
  it('orders due cards first, then new, then later ones', () => {
    const cards = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
    const states = { a: { ...newCard(T0), due: T0 + DAY }, c: { ...newCard(T0), due: T0 - MIN } };
    expect(reviewOrder(cards, states, T0).map((c) => c.id)).toEqual(['c', 'b', 'd', 'a']);
  });
  it('summarises a deck', () => {
    const states = { a: review(undefined, 2, T0), b: review(undefined, 0, T0) };
    const sum = deckSummary(['a', 'b', 'c'], states, T0 + 2 * MIN);
    expect(sum).toMatchObject({ total: 3, mastered: 1, due: 1, fresh: 1, pct: 33 });
  });
});
