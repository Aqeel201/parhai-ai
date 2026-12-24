import { describe, expect, it } from 'vitest';
import { addDays, dayKey, daysBetween, msUntilPktMidnight, weekKeys } from '@/logic/day';
import { consumeFree, emptyStats, freeLeft, FREE_PER_DAY, liveStreak, touchStreak, usedToday } from '@/logic/stats';

// 2026-12-24 18:59:59 UTC = 2026-12-24 23:59:59 PKT; one second later is midnight PKT.
const BEFORE_MIDNIGHT = Date.UTC(2026, 11, 24, 18, 59, 59);
const AFTER_MIDNIGHT = BEFORE_MIDNIGHT + 1000;

describe('PKT days', () => {
  it('uses Pakistan time, not UTC', () => {
    expect(dayKey(BEFORE_MIDNIGHT)).toBe('2026-12-24');
    expect(dayKey(AFTER_MIDNIGHT)).toBe('2026-12-25');
    // 20:00 UTC is already the next day in Pakistan
    expect(dayKey(Date.UTC(2026, 0, 1, 20, 0))).toBe('2026-01-02');
  });
  it('adds days across month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3);
  });
  it('gives a Monday-to-Sunday week', () => {
    const wk = weekKeys(Date.UTC(2026, 11, 25, 6)); // Fri 2026-12-25
    expect(wk[0]).toBe('2026-12-21');
    expect(wk[6]).toBe('2026-12-27');
  });
  it('counts down to midnight PKT', () => {
    expect(msUntilPktMidnight(BEFORE_MIDNIGHT)).toBe(1000);
    expect(msUntilPktMidnight(AFTER_MIDNIGHT)).toBe(24 * 3600 * 1000);
  });
});

describe('daily free-question counter', () => {
  it('allows exactly 5 questions a day', () => {
    let s = emptyStats();
    for (let i = 0; i < FREE_PER_DAY; i++) {
      const next = consumeFree(s, BEFORE_MIDNIGHT - 3600e3);
      expect(next).not.toBeNull();
      s = next!;
    }
    expect(freeLeft(s, BEFORE_MIDNIGHT)).toBe(0);
    expect(consumeFree(s, BEFORE_MIDNIGHT)).toBeNull();
  });
  it('resets at midnight Pakistan time', () => {
    let s = emptyStats();
    for (let i = 0; i < 5; i++) s = consumeFree(s, BEFORE_MIDNIGHT)!;
    expect(freeLeft(s, BEFORE_MIDNIGHT)).toBe(0);
    expect(freeLeft(s, AFTER_MIDNIGHT)).toBe(5);
    expect(usedToday(s, AFTER_MIDNIGHT)).toBe(0);
    const next = consumeFree(s, AFTER_MIDNIGHT)!;
    expect(next.daily).toEqual({ day: '2026-12-25', used: 1 });
    expect(freeLeft(next, AFTER_MIDNIGHT)).toBe(4);
  });
  it('does not reset at UTC midnight (05:00 PKT)', () => {
    let s = emptyStats();
    const pktMorning = Date.UTC(2026, 11, 25, 0, 30); // 05:30 PKT on the 25th
    s = consumeFree(s, Date.UTC(2026, 11, 24, 23, 0))!; // 04:00 PKT on the 25th
    expect(freeLeft(s, pktMorning)).toBe(4);
  });
  it('supports a custom limit', () => {
    const s = consumeFree(emptyStats(), AFTER_MIDNIGHT, 1)!;
    expect(consumeFree(s, AFTER_MIDNIGHT, 1)).toBeNull();
  });
});

describe('streak', () => {
  const day = (d: number) => Date.UTC(2026, 11, d, 7); // noon PKT
  it('grows on consecutive days and keeps the best', () => {
    let s = emptyStats();
    s = touchStreak(s, day(20)); s = touchStreak(s, day(21)); s = touchStreak(s, day(21)); s = touchStreak(s, day(22));
    expect(s.streak.current).toBe(3);
    expect(s.streak.best).toBe(3);
    s = touchStreak(s, day(25)); // missed 23 and 24
    expect(s.streak.current).toBe(1);
    expect(s.streak.best).toBe(3);
  });
  it('shows 0 once a full day is missed', () => {
    let s = touchStreak(emptyStats(), day(20));
    expect(liveStreak(s, day(20))).toBe(1);
    expect(liveStreak(s, day(21))).toBe(1);
    expect(liveStreak(s, day(22))).toBe(0);
  });
});
