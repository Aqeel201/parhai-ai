import { describe, expect, it } from 'vitest';
import { allQuestions, bankBySubject, buildQuiz, deckBank, shuffleOptions, solutions, totalCounts } from '@/data/bank';
import { bestMatch, scoreMatch } from '@/logic/match';
import { containRect, frameToCrop } from '@/logic/crop';
import { mulberry32 } from '@/logic/rng';

describe('content bank', () => {
  it('has at least 150 well-formed MCQs across 6 subjects', () => {
    expect(allQuestions.length).toBeGreaterThanOrEqual(150);
    expect(Object.keys(bankBySubject).sort()).toEqual(['biology', 'chemistry', 'english', 'maths', 'physics', 'reasoning']);
    const ids = new Set<string>();
    for (const q of allQuestions) {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.correct).toBeGreaterThanOrEqual(0);
      expect(q.correct).toBeLessThan(4);
      expect(q.explain.length).toBeGreaterThan(5);
      expect(q.explainUr).toMatch(/[\u0600-\u06FF]/);
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
    }
    for (const list of Object.values(bankBySubject)) expect(list.length).toBeGreaterThanOrEqual(20);
  });
  it('has 6+ flashcard decks and 20+ worked solutions', () => {
    expect(deckBank.length).toBeGreaterThanOrEqual(6);
    const cardIds = deckBank.flatMap((d) => d.cards.map((c) => c.id));
    expect(new Set(cardIds).size).toBe(cardIds.length);
    for (const d of deckBank) for (const c of d.cards) expect(!!(c.back || c.rows?.length)).toBe(true);
    expect(solutions.length).toBeGreaterThanOrEqual(20);
    for (const s of solutions) { expect(s.steps.length).toBeGreaterThan(0); expect(s.stepsUr?.length).toBe(s.steps.length); expect(s.keywords.length).toBeGreaterThan(0); }
    expect(totalCounts().mcqs).toBe(allQuestions.length);
  });
  it('shuffles options without losing the right answer', () => {
    const q = allQuestions[0];
    const sh = shuffleOptions(q, mulberry32(42));
    expect(sh.options[sh.correct]).toBe(q.options[q.correct]);
    expect([...sh.options].sort()).toEqual([...q.options].sort());
  });
  it('builds mocks from the exam blueprint', () => {
    const m = buildQuiz('mdcat-full', { seed: 'x' });
    expect(m.questions).toHaveLength(20);
    expect(m.questions.filter((q) => q.subject === 'biology')).toHaveLength(8);
    const e = buildQuiz('ecat-full', { seed: 'x' });
    expect(e.questions.filter((q) => q.subject === 'maths')).toHaveLength(6);
    expect(new Set(m.questions.map((q) => q.id)).size).toBe(20);
  });
  it('gives the same daily mock all day and a different one tomorrow', () => {
    const a = buildQuiz('daily', { seed: '2026-12-25' }).questions.map((q) => q.id);
    const b = buildQuiz('daily', { seed: '2026-12-25' }).questions.map((q) => q.id);
    const c = buildQuiz('daily', { seed: '2026-12-26' }).questions.map((q) => q.id);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });
  it('maps old topic ids and subject quizzes', () => {
    expect(buildQuiz('mdcat-biology').questions.every((q) => q.subject === 'biology')).toBe(true);
    expect(buildQuiz('physics').questions).toHaveLength(15);
  });
});

describe('offline answer matching', () => {
  it('picks the closest worked solution', () => {
    expect(bestMatch('differentiate x² sin x please', solutions)?.id).toBe('product-rule');
    expect(bestMatch('what is the pH of 0.01 M HCl?', solutions)?.id).toBe('ph');
    expect(bestMatch('two resistors in parallel across 6 V, find current', solutions)?.id).toBe('ohms-law');
    expect(bestMatch('find the next number in the series 2 4 8 16', solutions)?.id).toBe('series');
    expect(bestMatch('how many moles in 36 g of water', solutions)?.id).toBe('moles');
  });
  it('returns null when nothing is close', () => {
    expect(bestMatch('tell me a joke about cricket', solutions)).toBeNull();
    expect(scoreMatch('', ['protein'])).toBe(0);
  });
});

describe('crop mapping', () => {
  const box = { x: 16, y: 150, width: 358, height: 494 };
  it('finds where a contained image is drawn', () => {
    const r = containRect(box, 3000, 4000); // portrait photo, limited by width
    expect(r.width).toBeCloseTo(358);
    expect(r.height).toBeCloseTo(477.33, 1);
    expect(r.y).toBeCloseTo(150 + (494 - 477.33) / 2, 1);
  });
  it('maps the frame to image pixels', () => {
    const shown = containRect(box, 3000, 4000);
    const frame = { x: 26, y: shown.y + 100, width: 338, height: 120 };
    const c = frameToCrop(frame, box, 3000, 4000)!;
    const k = 3000 / 358;
    expect(c.originX).toBe(Math.floor(10 * k));
    expect(c.originY).toBe(Math.floor(100 * k));
    expect(c.width).toBe(Math.round(338 * k));
    expect(c.height).toBe(Math.round(120 * k));
  });
  it('clamps to the image and rejects a frame outside it', () => {
    const shown = containRect(box, 4000, 3000); // landscape: letterboxed top and bottom
    const c = frameToCrop({ x: 0, y: 0, width: 999, height: shown.y + 50 }, box, 4000, 3000)!;
    expect(c.originX).toBe(0); expect(c.originY).toBe(0);
    expect(c.width).toBe(4000);
    expect(c.height).toBe(Math.round(50 * (4000 / shown.width)));
    expect(frameToCrop({ x: 0, y: 0, width: 400, height: shown.y - 10 }, box, 4000, 3000)).toBeNull();
  });
});
