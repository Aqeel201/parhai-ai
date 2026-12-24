import { describe, expect, it } from 'vitest';
import { accuracy, bestScore, emptyStats, formatMinutes, recordCardReview, recordQuestion, recordQuiz, scoreQuiz, subjectMastery, weekView, weeksView } from '@/logic/stats';
import { review } from '@/logic/srs';

const NOW = Date.UTC(2026, 11, 25, 7); // Fri 12:00 PKT
const ans = (subject: string, pattern: string) => pattern.split('').map((c) => ({ subject, correct: c === '1' }));

describe('quiz scoring', () => {
  it('gives 10 XP per correct answer', () => {
    expect(scoreQuiz(ans('biology', '10100'))).toMatchObject({ correct: 2, total: 5, pct: 40, xp: 20, grade: 'D' });
  });
  it('adds a 50 XP bonus at 80% or more', () => {
    expect(scoreQuiz(ans('physics', '11110'))).toMatchObject({ pct: 80, xp: 90, grade: 'B' });
  });
  it('adds 20 more for a perfect score on 10+ questions', () => {
    expect(scoreQuiz(ans('maths', '1111111111')).xp).toBe(100 + 50 + 20);
    expect(scoreQuiz(ans('maths', '11111')).xp).toBe(50 + 50);
  });
  it('handles an empty quiz', () => {
    expect(scoreQuiz([])).toMatchObject({ correct: 0, total: 0, pct: 0, xp: 0 });
  });
});

describe('recording study data', () => {
  it('saves quiz results, subject accuracy, XP and streak', () => {
    const { stats, result } = recordQuiz(emptyStats(), { topic: 'biology', title: 'Biology practice', secs: 300 }, [...ans('biology', '1110'), ...ans('chemistry', '01')], NOW);
    expect(result).toMatchObject({ correct: 4, total: 6, topic: 'biology', day: '2026-12-25' });
    expect(stats.subjects.biology).toMatchObject({ correct: 3, total: 4 });
    expect(stats.subjects.chemistry).toMatchObject({ correct: 1, total: 2 });
    expect(accuracy(stats)).toBe(67);
    expect(stats.xp).toBe(40);
    expect(stats.streak.current).toBe(1);
    expect(stats.days['2026-12-25'].minutes).toBe(5);
    expect(bestScore(stats, 'biology')?.correct).toBe(4);
    expect(subjectMastery(stats)[0]).toMatchObject({ id: 'biology', pct: 75 });
  });
  it('counts asked questions and card reviews for the week view', () => {
    let s = recordQuestion(emptyStats(), 'maths', NOW);
    s = recordCardReview(s, 'h1', review(undefined, 2, NOW), NOW);
    expect(s.questions).toBe(1);
    expect(s.subjects.maths.asked).toBe(1);
    expect(s.srs.h1.interval).toBe(1);
    const wk = weekView(s, NOW);
    expect(wk.active).toEqual([false, false, false, false, true, false, false]);
    expect(wk.minutes[4]).toBe(3);
    expect(weeksView(s, NOW)[6]).toBe(3);
  });
  it('formats study time', () => {
    expect(formatMinutes(45)).toBe('45m');
    expect(formatMinutes(120)).toBe('2h');
    expect(formatMinutes(135)).toBe('2h 15m');
  });
});
