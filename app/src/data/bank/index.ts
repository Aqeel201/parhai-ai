// Offline content bank: 150+ MCQs, flashcard decks and worked solutions, plus quiz builders.
import type { Quiz, QuizQuestion } from '../types';
import { biology, chemistry, physics, type Row } from './mcqs-science';
import { english, maths, reasoning } from './mcqs-general';
import { deckBank } from './decks';
import { solutions } from './solutions';
import { hashString, mulberry32, shuffle } from '@/logic/rng';

export { deckBank, solutions };
export type BankQuestion = QuizQuestion & { subject: string; topic: string; explainUr: string };

const PREFIX: Record<string, string> = { biology: 'bio', chemistry: 'chem', physics: 'phy', english: 'eng', reasoning: 'lr', maths: 'math' };
export const SUBJECT_NAMES: Record<string, string> = { biology: 'Biology', chemistry: 'Chemistry', physics: 'Physics', english: 'English', reasoning: 'Logical reasoning', maths: 'Maths' };
const toQ = (subject: string) => (r: Row, i: number): BankQuestion => ({
  id: `${PREFIX[subject]}-${String(i + 1).padStart(2, '0')}`, subject, topic: r[0], q: r[1], options: [...r[2]], correct: r[3],
  explain: r[4], explainUr: r[5], tag: `${SUBJECT_NAMES[subject]} · ${r[0]}`,
});
export const bankBySubject: Record<string, BankQuestion[]> = {
  biology: biology.map(toQ('biology')), chemistry: chemistry.map(toQ('chemistry')), physics: physics.map(toQ('physics')),
  english: english.map(toQ('english')), reasoning: reasoning.map(toQ('reasoning')), maths: maths.map(toQ('maths')),
};
export const allQuestions: BankQuestion[] = Object.values(bankBySubject).flat();

/** Shuffle the options of a question, keeping track of the correct one. */
export function shuffleOptions<T extends QuizQuestion>(q: T, rand: () => number): T {
  const order = shuffle([0, 1, 2, 3].slice(0, q.options.length), rand);
  return { ...q, options: order.map((k) => q.options[k]), correct: order.indexOf(q.correct) };
}
function pick(subject: string, n: number, rand: () => number): BankQuestion[] {
  return shuffle(bankBySubject[subject] ?? [], rand).slice(0, n);
}
// Exam blueprints (questions per subject for a 20-question mock).
export const BLUEPRINTS: Record<string, Record<string, number>> = {
  MDCAT: { biology: 8, chemistry: 5, physics: 4, english: 2, reasoning: 1 },
  ECAT: { maths: 6, physics: 6, chemistry: 5, english: 3 },
};
export type QuizMeta = { topic: string; title: string; sub: string; subject: string; icon: 'leaf' | 'flask' | 'atom' | 'pi' | 'text' | 'bulb'; color: string; bg: string };
export const quizCatalog: QuizMeta[] = [
  { topic: 'mdcat-full', title: 'MDCAT full mock', sub: '20 MCQs · all MDCAT subjects', subject: 'all', icon: 'leaf', color: '#0E9F6E', bg: '#EEFBF5' },
  { topic: 'ecat-full', title: 'ECAT full mock', sub: '20 MCQs · maths, physics, chemistry, English', subject: 'all', icon: 'pi', color: '#2D9CDB', bg: '#E8F4FB' },
  { topic: 'biology', title: 'Biology practice', sub: `15 MCQs from ${biology.length}`, subject: 'biology', icon: 'leaf', color: '#0E9F6E', bg: '#EEFBF5' },
  { topic: 'chemistry', title: 'Chemistry practice', sub: `15 MCQs from ${chemistry.length}`, subject: 'chemistry', icon: 'flask', color: '#0EA5A4', bg: '#E3F7F6' },
  { topic: 'physics', title: 'Physics practice', sub: `15 MCQs from ${physics.length}`, subject: 'physics', icon: 'atom', color: '#2D9CDB', bg: '#E8F4FB' },
  { topic: 'maths', title: 'Maths practice', sub: `15 MCQs from ${maths.length}`, subject: 'maths', icon: 'pi', color: '#0E9F6E', bg: '#EEFBF5' },
  { topic: 'english', title: 'English practice', sub: `15 MCQs from ${english.length}`, subject: 'english', icon: 'text', color: '#F04F5E', bg: '#FDECEE' },
  { topic: 'reasoning', title: 'Logical reasoning', sub: `15 MCQs from ${reasoning.length}`, subject: 'reasoning', icon: 'bulb', color: '#FF9F1C', bg: '#FFF4E0' },
];
// Old v0.1 topic ids still open the right quiz.
const ALIASES: Record<string, string> = { 'mdcat-biology': 'biology', 'mdcat-chemistry': 'chemistry', 'ecat-physics': 'physics' };

/**
 * Builds a quiz. `seed` makes it repeatable (the daily mock uses the day as seed);
 * without a seed each attempt gets a fresh random set.
 */
export function buildQuiz(topicIn: string, opts: { seed?: string; exam?: string; subjects?: string[] } = {}): Quiz {
  const topic = ALIASES[topicIn] ?? topicIn;
  const rand = opts.seed ? mulberry32(hashString(topic + '|' + opts.seed)) : Math.random;
  let questions: BankQuestion[] = [];
  let title = 'Practice', exam = opts.exam ?? 'MDCAT', subject = 'Mixed';
  if (topic === 'daily') {
    const exm = opts.exam === 'ECAT' ? 'ECAT' : 'MDCAT';
    const bp = BLUEPRINTS[exm];
    questions = Object.entries(bp).flatMap(([s, n]) => pick(s, n, rand));
    title = 'Daily mock test'; exam = exm; subject = 'Mixed';
  } else if (topic === 'mdcat-full' || topic === 'ecat-full') {
    exam = topic === 'ecat-full' ? 'ECAT' : 'MDCAT';
    questions = Object.entries(BLUEPRINTS[exam]).flatMap(([s, n]) => pick(s, n, rand));
    title = `${exam} full mock`; subject = 'Mixed';
  } else if (bankBySubject[topic]) {
    questions = pick(topic, 15, rand);
    title = 'Practice quiz'; subject = SUBJECT_NAMES[topic];
    exam = topic === 'maths' ? 'ECAT' : topic === 'english' || topic === 'reasoning' ? 'Entry test' : opts.exam ?? 'MDCAT';
  } else {
    questions = pick('biology', 15, rand); title = 'Practice quiz'; subject = 'Biology';
  }
  return { topic, title, exam, subject, questions: questions.map((q) => shuffleOptions(q, rand)) };
}
export const deckById = (id: string) => deckBank.find((d) => d.id === id);
export const totalCounts = () => ({ mcqs: allQuestions.length, decks: deckBank.length, cards: deckBank.reduce((a, d) => a + d.cards.length, 0), solutions: solutions.length });
