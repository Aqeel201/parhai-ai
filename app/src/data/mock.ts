// Local mock layer: the app runs fully offline on this data when EXPO_PUBLIC_API_URL is not set.
import type { Answer, ChatMsg, Deck, Plan, Progress, Quiz, RecentItem, Subject, User, Lang } from './types';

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
  { id: 'biology', name: 'Biology', icon: 'leaf', solved: 42, color: '#0E9F6E', bg: '#EEFBF5', levels: ['entry'] },
  { id: 'chemistry', name: 'Chemistry', icon: 'flask', solved: 28, color: '#0EA5A4', bg: '#E3F7F6', levels: ['entry', 'bs'] },
  { id: 'physics', name: 'Physics', icon: 'atom', solved: 15, color: '#2D9CDB', bg: '#E8F4FB', levels: ['entry', 'bs'] },
  { id: 'maths', name: 'Maths', icon: 'pi', solved: 11, color: '#0E9F6E', bg: '#EEFBF5', levels: ['entry', 'bs'] },
  { id: 'english', name: 'English', icon: 'text', solved: 9, color: '#F04F5E', bg: '#FDECEE', levels: ['entry', 'competitive'] },
  { id: 'reasoning', name: 'Reasoning', icon: 'bulb', solved: 6, color: '#FF9F1C', bg: '#FFF4E0', levels: ['entry', 'competitive'] },
];

export const answers: Record<string, Answer> = {
  'product-rule': {
    id: 'product-rule', question: 'Differentiate y = x² sin x', topic: 'Calculus', subject: 'maths', tags: ['Calculus', 'Product rule · BS'],
    steps: [
      { title: 'Spot the rule: a product of two functions', math: '(uv)′ = u′v + uv′' },
      { title: 'Differentiate each part', math: 'u = x² → u′ = 2x\nv = sin x → v′ = cos x' },
      { title: 'Put it together', math: 'y′ = (2x)(sin x) + (x²)(cos x)' },
    ],
    answer: 'y′ = 2x sin x + x² cos x',
    check: 'at x = 0 the curve is flat, and y′(0) = 0 ✓',
    stepsUr: [
      { title: 'قاعدہ پہچانیں: دو functions کا حاصلِ ضرب', math: '(uv)′ = u′v + uv′' },
      { title: 'اب دونوں حصوں کا derivative نکالیں', math: 'u = x² → u′ = 2x\nv = sin x → v′ = cos x' },
      { title: 'دونوں کو جوڑ دیں', math: 'y′ = (2x)(sin x) + (x²)(cos x)' },
    ],
    answerUr: 'y′ = 2x sin x + x² cos x',
    checkUr: 'x = 0 پر curve سیدھا ہے، اور y′(0) = 0 ✓',
  },
  'ribosome': {
    id: 'ribosome', question: 'Where are proteins made in a cell?', topic: 'Biology', subject: 'biology', tags: ['Biology', 'Cell structure · MDCAT'],
    steps: [
      { title: 'Recall what makes proteins', text: 'Proteins are built from amino acids following the code in mRNA.' },
      { title: 'Find the organelle that reads mRNA', text: 'Ribosomes (free in cytoplasm or on rough ER) read mRNA codons.' },
      { title: 'Rule out the others', text: 'Lysosomes digest, Golgi packs and ships, centrioles help in cell division.' },
    ],
    answer: 'Ribosomes',
    check: 'rough ER looks "rough" because ribosomes sit on it ✓',
    stepsUr: [
      { title: 'یاد کریں proteins کیسے بنتے ہیں', text: 'Proteins امائنو ایسڈز سے mRNA کے code کے مطابق بنتے ہیں۔' },
      { title: 'وہ organelle جو mRNA پڑھتا ہے', text: 'Ribosomes سائٹوپلازم یا rough ER پر mRNA پڑھتے ہیں۔' },
      { title: 'باقی options ہٹائیں', text: 'Lysosome ہضم کرتا ہے، Golgi پیک کرتا ہے۔' },
    ],
    answerUr: 'Ribosomes',
    checkUr: 'Rough ER پر ribosomes ہوتے ہیں ✓',
  },
};

export const recent: RecentItem[] = [
  { id: 'r1', title: 'Differentiate y = x² sin x', meta: 'Calculus · BS · 2h ago', subject: 'maths', math: true, answerId: 'product-rule' },
  { id: 'r2', title: 'Where are proteins made in a cell?', meta: 'Biology · MDCAT · Yesterday', subject: 'biology', answerId: 'ribosome' },
];

/** Builds a generic mock answer for any typed question, so the offline app never dead-ends. */
export function mockAnswerFor(question: string): Answer {
  const q = question.trim();
  const lower = q.toLowerCase();
  if (/x²|x\^2|sin x|differentiat/.test(lower)) return { ...answers['product-rule'], id: 'q-' + Date.now(), question: q || answers['product-rule'].question };
  if (/protein|ribosom|organelle|cell/.test(lower)) return { ...answers['ribosome'], id: 'q-' + Date.now(), question: q };
  return {
    id: 'q-' + Date.now(), question: q || 'Your question', topic: 'General', subject: 'reasoning', tags: ['Sample answer', 'Offline mode'],
    steps: [
      { title: 'Understand what is asked', text: 'Underline the key words and write down what is given.' },
      { title: 'Pick the right idea or formula', text: 'Match the question to a rule you already know from your syllabus.' },
      { title: 'Solve step by step', text: 'Work one small step at a time and keep units with every number.' },
    ],
    answer: 'This is a sample answer (offline demo). Connect the server for real AI answers.',
    check: 'put your answer back into the question to see if it fits ✓',
    stepsUr: [
      { title: 'سوال سمجھیں', text: 'اہم الفاظ پر نشان لگائیں اور جو دیا گیا ہے لکھ لیں۔' },
      { title: 'صحیح قاعدہ چنیں', text: 'سوال کو اپنے syllabus کے کسی قاعدے سے ملائیں۔' },
      { title: 'قدم بہ قدم حل کریں', text: 'ایک وقت میں ایک چھوٹا قدم اٹھائیں۔' },
    ],
    answerUr: 'یہ نمونے کا جواب ہے (offline demo)۔',
    checkUr: 'جواب کو واپس سوال میں رکھ کر دیکھیں ✓',
    provider: 'mock',
  };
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

const bioQuestions = [
  { q: 'Which organelle is the site of protein synthesis in a cell?', options: ['Ribosome', 'Lysosome', 'Golgi apparatus', 'Centriole'], correct: 0, explain: 'Ribosomes read mRNA and join amino acids into proteins. Lysosomes digest; the Golgi packs and ships proteins.' },
  { q: 'The powerhouse of the cell is the:', options: ['Nucleus', 'Mitochondrion', 'Vacuole', 'Ribosome'], correct: 1, explain: 'Mitochondria make most of the cell’s ATP by aerobic respiration.' },
  { q: 'Which molecule carries amino acids to the ribosome?', options: ['mRNA', 'rRNA', 'tRNA', 'DNA'], correct: 2, explain: 'tRNA brings the matching amino acid using its anticodon.' },
  { q: 'Cell membrane is mainly made of:', options: ['Cellulose', 'Phospholipids and proteins', 'Chitin', 'Starch'], correct: 1, explain: 'The fluid mosaic model: a phospholipid bilayer with proteins.' },
  { q: 'Which organelle contains digestive enzymes?', options: ['Lysosome', 'Peroxisome', 'Ribosome', 'Plastid'], correct: 0, explain: 'Lysosomes hold hydrolytic enzymes that break down waste.' },
];
export const quizzes: Record<string, Quiz> = {
  'mdcat-biology': {
    topic: 'mdcat-biology', title: 'Mock test', exam: 'MDCAT', subject: 'Biology',
    questions: Array.from({ length: 20 }).map((_, i) => ({ id: 'b' + i, tag: 'Past-paper style MCQ', ...bioQuestions[(i + 0) % bioQuestions.length] })),
  },
  'mdcat-chemistry': {
    topic: 'mdcat-chemistry', title: 'Quick quiz', exam: 'MDCAT', subject: 'Chemistry',
    questions: [
      { id: 'c1', tag: 'Concept MCQ', q: 'The bond angle in methane (CH₄) is:', options: ['180°', '120°', '109.5°', '104.5°'], correct: 2, explain: 'CH₄ is sp³ hybridised, so it is tetrahedral with 109.5°.' },
      { id: 'c2', tag: 'Concept MCQ', q: 'Hybridisation of carbon in ethyne (C₂H₂) is:', options: ['sp', 'sp²', 'sp³', 'dsp²'], correct: 0, explain: 'A triple bond leaves two electron domains: sp, linear, 180°.' },
      { id: 'c3', tag: 'Concept MCQ', q: 'pH of a neutral solution at 25 °C is:', options: ['0', '7', '14', '1'], correct: 1, explain: '[H⁺] = 10⁻⁷ M so pH = 7.' },
      { id: 'c4', tag: 'Concept MCQ', q: 'Which is the most electronegative element?', options: ['Oxygen', 'Chlorine', 'Fluorine', 'Nitrogen'], correct: 2, explain: 'Fluorine has the highest electronegativity (3.98).' },
      { id: 'c5', tag: 'Concept MCQ', q: 'Avogadro’s number is about:', options: ['6.02 × 10²³', '3.0 × 10⁸', '9.8', '1.6 × 10⁻¹⁹'], correct: 0, explain: 'One mole contains 6.02 × 10²³ particles.' },
    ],
  },
  'ecat-physics': {
    topic: 'ecat-physics', title: 'Quick quiz', exam: 'ECAT', subject: 'Physics',
    questions: [
      { id: 'p1', tag: 'Numerical MCQ', q: 'A car goes from 0 to 20 m/s in 5 s. Its acceleration is:', options: ['2 m/s²', '4 m/s²', '5 m/s²', '100 m/s²'], correct: 1, explain: 'a = Δv/t = 20/5 = 4 m/s².' },
      { id: 'p2', tag: 'Concept MCQ', q: 'SI unit of force is:', options: ['Joule', 'Watt', 'Newton', 'Pascal'], correct: 2, explain: '1 N = 1 kg·m/s².' },
      { id: 'p3', tag: 'Numerical MCQ', q: 'Weight of a 10 kg mass (g = 10 m/s²) is:', options: ['1 N', '10 N', '100 N', '1000 N'], correct: 2, explain: 'W = mg = 10 × 10 = 100 N.' },
      { id: 'p4', tag: 'Concept MCQ', q: 'Which quantity is a vector?', options: ['Speed', 'Mass', 'Displacement', 'Time'], correct: 2, explain: 'Displacement has both size and direction.' },
      { id: 'p5', tag: 'Concept MCQ', q: 'Kinetic energy formula is:', options: ['mgh', '½mv²', 'Fd', 'mv'], correct: 1, explain: 'KE = ½mv².' },
    ],
  },
};
export const quizList = [
  { topic: 'mdcat-biology', title: 'MDCAT Biology mock test', sub: '20 MCQs · Cell biology', icon: 'leaf' as const, color: '#0E9F6E', bg: '#EEFBF5' },
  { topic: 'mdcat-chemistry', title: 'MDCAT Chemistry quiz', sub: '5 MCQs · Bonding', icon: 'flask' as const, color: '#0EA5A4', bg: '#E3F7F6' },
  { topic: 'ecat-physics', title: 'ECAT Physics quiz', sub: '5 MCQs · Motion', icon: 'atom' as const, color: '#2D9CDB', bg: '#E8F4FB' },
];

export const decks: Record<string, Deck> = {
  hybridisation: {
    id: 'hybridisation', title: 'Hybridisation', subtitle: 'MDCAT Chemistry',
    cards: [
      { id: 'h1', front: 'What shape and bond angle does each hybridisation give?', rows: [{ k: 'sp', v: 'Linear · 180°' }, { k: 'sp²', v: 'Trigonal planar · 120°' }, { k: 'sp³', v: 'Tetrahedral · 109.5°' }], tip: 'Memory tip: “More p, smaller angle.”', example: 'Example: CH₄ is sp³, so its H–C–H angle is 109.5°.' },
      { id: 'h2', front: 'Hybridisation of carbon in ethene (C₂H₄)?', back: 'sp² — one double bond, trigonal planar, 120°.', tip: 'Memory tip: double bond → sp².', example: 'Each C has 3 electron domains.' },
      { id: 'h3', front: 'Hybridisation of N in ammonia (NH₃)?', back: 'sp³ — with one lone pair, so the shape is pyramidal (107°).', tip: 'Lone pairs squeeze the angle.', example: 'H₂O is also sp³, bent, 104.5°.' },
      { id: 'h4', front: 'How many σ and π bonds in ethyne (C₂H₂)?', back: '3 σ bonds and 2 π bonds.', tip: 'Triple bond = 1 σ + 2 π.', example: 'H–C≡C–H' },
      { id: 'h5', front: 'Which has more s-character: sp or sp³?', back: 'sp (50% s) vs sp³ (25% s).', tip: 'More s → shorter, stronger bond.', example: 'C–H in ethyne is shortest.' },
    ],
  },
  'cell-biology': {
    id: 'cell-biology', title: 'Cell biology', subtitle: 'MDCAT Biology',
    cards: [
      { id: 'b1', front: 'Site of protein synthesis?', back: 'Ribosomes', tip: 'R for Ribosome, R for “make pRotein”.', example: 'Found free or on rough ER.' },
      { id: 'b2', front: 'Powerhouse of the cell?', back: 'Mitochondria — make ATP by aerobic respiration.', tip: 'Has its own DNA.', example: 'Muscle cells have many.' },
      { id: 'b3', front: 'Function of Golgi apparatus?', back: 'Modifies, packs and ships proteins and lipids.', tip: 'The cell’s post office.', example: 'Forms lysosomes too.' },
      { id: 'b4', front: 'Suicide bags of the cell?', back: 'Lysosomes', tip: 'They hold digestive enzymes.', example: 'Autolysis.' },
      { id: 'b5', front: 'Model of cell membrane?', back: 'Fluid mosaic model (Singer & Nicolson, 1972).', tip: 'Phospholipid sea, protein icebergs.', example: '' },
    ],
  },
};
export const deckList = [
  { id: 'hybridisation', title: 'Hybridisation', sub: 'MDCAT Chemistry · 5 cards', icon: 'flask' as const, color: '#0EA5A4', bg: '#E3F7F6' },
  { id: 'cell-biology', title: 'Cell biology', sub: 'MDCAT Biology · 5 cards', icon: 'leaf' as const, color: '#0E9F6E', bg: '#EEFBF5' },
];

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
