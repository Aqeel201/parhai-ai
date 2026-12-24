// Which source label an answer shows on screen.
import type { Answer } from '@/data/types';

export type AnswerSource = 'ai' | 'sample' | 'demo';
export const AI_LABEL = 'AI answer – check it yourself';

/** "ai" = live answer from the Parhai AI server; "sample" = offline/busy fallback while live AI is on; "demo" = app built without a server. */
export function answerSource(a: Pick<Answer, 'ai' | 'provider'>, mockMode: boolean): AnswerSource {
  if (a.ai === true || (a.provider ?? '').startsWith('cloudflare') || a.provider === 'gemini' || a.provider === 'groq') return 'ai';
  return mockMode ? 'demo' : 'sample';
}
