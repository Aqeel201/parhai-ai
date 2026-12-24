// Local mock layer: the app runs fully offline on this data when EXPO_PUBLIC_API_URL is not set.
import type { Answer, ChatMsg, Plan, Progress, Subject, User, Lang } from './types';
import { solutions } from './bank/solutions';
import { bestMatch } from '@/logic/match';


export const demoUser: User = {
  id: 'demo', name: 'Ayesha Khan', email: 'ayesha.khan@gmail.com', dob: '2006-03-14',
  level: 'entry', exam: 'MDCAT', subjects: ['biology', 'chemistry', 'physics'], lang: 'mix', plan: 'free',
};

export const levels = [
  { id: 'entry', title: 'Entry test prep', sub: 'MDCAT · ECAT · NTS', dot: '#0E9F6E' },
  { id: 'bs', title: 'University (BS)', sub: 'Semester courses', dot: '#2D9CDB' },
  { id: 'competitive', title: 'Competitive exams', sub: 'CSS · PPSC', dot: '#FF9F1C' },
];
export const examsByLevel: Record<string, string[]> = {
  entry: ['MDCAT', 'ECAT', 'NUST NET', 'NTS'],
  bs: ['Calculus I', 'Programming', 'Physics I', 'Statistics'],
  competitive: ['CSS', 'PPSC', 'FPSC', 'NTS GAT'],
};
export const subjectOptions = [
  { id: 'biology', name: 'Biology' }, { id: 'chemistry', name: 'Chemistry' }, { id: 'physics', name: 'Physics' },
  { id: 'english', name: 'English' }, { id: 'reasoning', name: 'Logical reasoning' }, { id: 'maths', name: 'Maths' },
];
export const langOptions: { id: Lang; label: string; sub: string; urdu?: boolean; subUrdu?: boolean }[] = [
  { id: 'en', label: 'English', sub: 'Simple' },
  { id: 'ur', label: 'اردو', sub: 'Urdu', urdu: true },
  { id: 'roman', label: 'Roman Urdu', sub: '' },
  { id: 'mix', label: 'Mix', sub: 'Eng + اردو' },
];

export const subjects: Subject[] = [
  { id: 'biology', name: 'Biology', icon: 'leaf', solved: 0, color: '#0E9F6E', bg: '#EEFBF5', levels: ['entry'] },
  { id: 'chemistry', name: 'Chemistry', icon: 'flask', solved: 0, color: '#0EA5A4', bg: '#E3F7F6', levels: ['entry', 'bs'] },
  { id: 'physics', name: 'Physics', icon: 'atom', solved: 0, color: '#2D9CDB', bg: '#E8F4FB', levels: ['entry', 'bs'] },
  { id: 'maths', name: 'Maths', icon: 'pi', solved: 0, color: '#0E9F6E', bg: '#EEFBF5', levels: ['entry', 'bs'] },
  { id: 'english', name: 'English', icon: 'text', solved: 0, color: '#F04F5E', bg: '#FDECEE', levels: ['entry', 'competitive'] },
  { id: 'reasoning', name: 'Reasoning', icon: 'bulb', solved: 0, color: '#FF9F1C', bg: '#FFF4E0', levels: ['entry', 'competitive'] },
];


/** Worked sample solutions by id (offline mode). */
export const answers: Record<string, Answer> = Object.fromEntries(solutions.map(({ keywords, ...a }) => [a.id, a]));

const GENERIC: Omit<Answer, 'id' | 'question'> = {
  topic: 'General', subject: 'reasoning', tags: ['Study tip', 'Offline mode'],
  steps: [
    { title: 'Understand what is asked', text: 'Underline the key words and write down what is given.' },
    { title: 'Pick the right idea or formula', text: 'Match the question to a rule you already know from your syllabus.' },
    { title: 'Solve step by step', text: 'Work one small step at a time and keep units with every number.' },
  ],
  answer: 'Offline demo: no close sample found. Real AI answers come when the Parhai AI server is connected.',
  check: 'put your answer back into the question to see if it fits ✓',
  stepsUr: [
    { title: 'سوال سمجھیں', text: 'اہم الفاظ پر نشان لگائیں اور جو دیا گیا ہے لکھ لیں۔' },
    { title: 'صحیح قاعدہ چنیں', text: 'سوال کو اپنے syllabus کے کسی قاعدے سے ملائیں۔' },
    { title: 'قدم بہ قدم حل کریں', text: 'ایک وقت میں ایک چھوٹا قدم اٹھائیں۔' },
  ],
  answerUr: 'Offline demo: اس سوال کا قریبی نمونہ نہیں ملا۔',
  checkUr: 'جواب کو واپس سوال میں رکھ کر دیکھیں ✓',
};

/**
 * Offline answer: the worked sample solution closest to the question (by keywords).
 * The returned answer keeps the student's own question text and is marked provider "mock".
 */
export function mockAnswerFor(question: string): Answer {
  const q = question.trim();
  const hit = bestMatch(q, solutions);
  const id = 'q-' + Date.now();
  if (!hit) return { ...GENERIC, id, question: q || 'Your question', provider: 'mock', createdAt: new Date().toISOString() };
  const { keywords, ...a } = hit;
  const same = q.toLowerCase().replace(/\s+/g, ' ') === a.question.toLowerCase();
  return {
    ...a, id, question: q || a.question, provider: 'mock', createdAt: new Date().toISOString(),
    tags: same ? a.tags : [a.tags[0], 'Closest worked example'], sampleOf: same ? undefined : a.question,
  };
}
/** Short chat reply in the mock mode, built from the closest worked example. */
export function mockChatReply(question: string, urdu: boolean): string | null {
  const hit = bestMatch(question, solutions);
  if (!hit) return null;
  const steps = urdu && hit.stepsUr ? hit.stepsUr : hit.steps;
  const head = urdu ? `یہ ملتی جلتی مثال دیکھیں: ${hit.question}` : `Here is a similar worked example: **${hit.question}**`;
  const body = steps.map((st, i) => `${i + 1}. ${st.title}${st.math ? ': ' + st.math : st.text ? ': ' + st.text : ''}`).join('\n');
  const ans = urdu ? `جواب: ${hit.answerUr ?? hit.answer}` : `**Answer:** ${hit.answer}`;
  return `${head}\n${body}\n${ans}`;
}

export const chatSeed: ChatMsg[] = [
  { id: 'm1', from: 'me', text: 'Why are there two terms in the product rule?' },
  { id: 'm2', from: 'ai', text: 'Because **both parts change**. First let only u change: that gives u′v. Then let only v change: that gives uv′. Add them for the total change.' },
  { id: 'm3', from: 'me', text: 'Ye Urdu mein samjhao please' },
  { id: 'm4', from: 'ai', urdu: true, text: 'ضرور! یہاں دونوں حصے بدلتے ہیں، اس لیے ہر حصے کی تبدیلی کا اثر الگ آتا ہے۔ دونوں کو جمع کریں تو پوری تبدیلی ملتی ہے۔' },
  { id: 'm5', from: 'ai', kind: 'yourturn', text: 'Differentiate y = x³ cos x. Try it before I show you.' },
];
export const chatReplies: Record<string, string> = {
  hint: 'Hint: let u = x³ and v = cos x. What are u′ and v′?',
  example: 'Example: y = x sin x → y′ = sin x + x cos x. Same pattern: (first)′·second + first·(second)′.',
  quiz: 'Quick check: what is the derivative of x² eˣ? (a) 2x eˣ (b) eˣ(x² + 2x) (c) x² eˣ',
  correct: 'Shabash! 3x² cos x − x³ sin x is correct. You used u′v + uv′ perfectly.',
  default: 'Good question! Think of it in small steps: write u and v, find u′ and v′, then use u′v + uv′. Want a hint?',
};

export const progress: Progress = {
  streak: 12, best: 19, freezes: 2, week: [true, true, true, true, true, false, false],
  questions: 86, accuracy: 78, studyTime: '5h 40m', minutes: [20, 36, 28, 42, 52, 6, 4],
  mastery: [
    { label: 'Biology · Cell structure', pct: 72, color: '#0E9F6E' },
    { label: 'Chemistry · Bonding', pct: 58, color: '#0EA5A4' },
    { label: 'Physics · Motion', pct: 44, color: '#2D9CDB' },
  ],
  group: {
    name: 'MDCAT 2027', rank: 3, friends: 5,
    members: [
      { name: 'Hamza', xp: 1420 }, { name: 'Sana', xp: 1310 }, { name: 'Ayesha (you)', xp: 1180, me: true },
      { name: 'Bilal', xp: 960 }, { name: 'Zainab', xp: 870 }, { name: 'Usman', xp: 640 },
    ],
  },
};

export const plans: Plan[] = [
  { id: 'yearly', title: 'Yearly', sub: '7-day free trial, then Rs 2,499/yr', price: 'Rs 208', per: 'per month', badge: 'Save 30%' },
  { id: 'monthly', title: 'Monthly', sub: 'Cancel anytime', price: 'Rs 299', per: 'per month' },
];
export const proFeatures = [
  'Many more photo & voice questions', 'English, Urdu & Roman Urdu help', 'MDCAT / ECAT-style mock tests', 'Read aloud and smart flashcards', 'Study groups, no ads',
];
export const FREE_DAILY = 5;
