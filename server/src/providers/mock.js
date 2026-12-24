// Offline provider: returns sample answers. Default when AI_PROVIDER is not set.
import { parseAnswer } from './prompt.js';

const PRODUCT_RULE = {
  question: 'Differentiate y = x² sin x', topic: 'Calculus', subject: 'maths', tags: ['Calculus', 'Product rule · BS'],
  steps: [
    { title: 'Spot the rule: a product of two functions', math: '(uv)′ = u′v + uv′' },
    { title: 'Differentiate each part', math: 'u = x² → u′ = 2x\nv = sin x → v′ = cos x' },
    { title: 'Put it together', math: 'y′ = (2x)(sin x) + (x²)(cos x)' },
  ],
  answer: 'y′ = 2x sin x + x² cos x', check: 'at x = 0 the curve is flat, and y′(0) = 0 ✓',
  stepsUr: [
    { title: 'قاعدہ پہچانیں: دو functions کا حاصلِ ضرب', math: '(uv)′ = u′v + uv′' },
    { title: 'اب دونوں حصوں کا derivative نکالیں', math: 'u = x² → u′ = 2x\nv = sin x → v′ = cos x' },
    { title: 'دونوں کو جوڑ دیں', math: 'y′ = (2x)(sin x) + (x²)(cos x)' },
  ],
  answerUr: 'y′ = 2x sin x + x² cos x', checkUr: 'x = 0 پر curve سیدھا ہے، اور y′(0) = 0 ✓',
};
const RIBOSOME = {
  question: 'Where are proteins made in a cell?', topic: 'Biology', subject: 'biology', tags: ['Biology', 'Cell structure · MDCAT'],
  steps: [
    { title: 'Recall what makes proteins', text: 'Proteins are built from amino acids following the code in mRNA.' },
    { title: 'Find the organelle that reads mRNA', text: 'Ribosomes (free in cytoplasm or on rough ER) read mRNA codons.' },
    { title: 'Rule out the others', text: 'Lysosomes digest, Golgi packs and ships, centrioles help in cell division.' },
  ],
  answer: 'Ribosomes', check: 'rough ER looks "rough" because ribosomes sit on it ✓',
};
const GENERIC = (q) => ({
  question: q || 'Your question', topic: 'General', subject: 'reasoning', tags: ['Sample answer', 'Mock AI'],
  steps: [
    { title: 'Understand what is asked', text: 'Underline the key words and write down what is given.' },
    { title: 'Pick the right idea or formula', text: 'Match the question to a rule you already know from your syllabus.' },
    { title: 'Solve step by step', text: 'Work one small step at a time and keep units with every number.' },
  ],
  answer: 'This is a sample answer from the mock AI provider. Set AI_PROVIDER=gemini for real answers.',
  check: 'put your answer back into the question to see if it fits ✓',
});

export const mockProvider = {
  name: 'mock',
  async ask({ text, imageBase64 }) {
    const low = String(text || '').toLowerCase();
    let a;
    if (imageBase64 && !text) a = PRODUCT_RULE;
    else if (/x²|x\^2|sin x|differentiat/.test(low)) a = { ...PRODUCT_RULE, question: text };
    else if (/protein|ribosom|organelle/.test(low)) a = { ...RIBOSOME, question: text };
    else a = GENERIC(text);
    return { ...parseAnswer(a, text), provider: 'mock' };
  },
};
