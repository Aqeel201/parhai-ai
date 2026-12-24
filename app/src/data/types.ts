export type Lang = 'en' | 'ur' | 'roman' | 'mix';
export type User = { id: string; name: string; email: string; dob: string; level?: string; exam?: string; subjects?: string[]; lang?: Lang; plan: 'free' | 'pro' };
export type Subject = { id: string; name: string; icon: 'leaf' | 'flask' | 'atom' | 'pi' | 'text' | 'bulb'; solved: number; color: string; bg: string; levels: string[] };
export type Step = { title: string; math?: string; text?: string };
export type Answer = {
  id: string; question: string; topic: string; tags: string[]; subject: string;
  steps: Step[]; answer: string; check?: string;
  stepsUr?: Step[]; answerUr?: string; checkUr?: string;
  provider?: string; model?: string; ai?: boolean; createdAt?: string; sampleOf?: string; refused?: boolean;
};
export type RecentItem = { id: string; title: string; meta: string; subject: string; math?: boolean; answerId: string };
export type QuizQuestion = { id: string; q: string; options: string[]; correct: number; explain: string; explainUr?: string; tag: string; subject?: string; topic?: string };
export type Quiz = { topic: string; title: string; exam: string; subject: string; questions: QuizQuestion[] };
export type Flashcard = { id: string; front: string; rows?: { k: string; v: string }[]; back?: string; tip?: string; example?: string };
export type Deck = { id: string; title: string; subtitle: string; cards: Flashcard[] };
export type Progress = {
  streak: number; best: number; freezes: number; week: boolean[]; questions: number; accuracy: number; studyTime: string;
  minutes: number[]; mastery: { label: string; pct: number; color: string }[];
  group: { name: string; rank: number; friends: number; members: { name: string; xp: number; me?: boolean }[] };
};
export type ChatMsg = { id: string; from: 'me' | 'ai'; text: string; urdu?: boolean; kind?: 'text' | 'yourturn' };
export type Plan = { id: 'yearly' | 'monthly'; title: string; sub: string; price: string; per: string; badge?: string };
