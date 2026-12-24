// Which source label an answer shows on screen.
import type { Answer } from '@/data/types';

export type AnswerSource = 'ai' | 'sample' | 'demo' | 'refused';
export const AI_LABEL = 'AI answer – check it yourself';

/** "refused" = kind refusal from the server filter (live-exam cheating); "ai" = live answer from the Parhai AI server; "sample" = offline/busy fallback while live AI is on; "demo" = app built without a server. */
export function answerSource(a: Pick<Answer, 'ai' | 'provider'> & { refused?: boolean }, mockMode: boolean): AnswerSource {
  if (a.provider === 'guard' || (a.refused === true && a.ai !== true)) return 'refused'; // server's live-exam filter: no label, no retry
  if (a.ai === true || (a.provider ?? '').startsWith('cloudflare') || a.provider === 'gemini' || a.provider === 'groq') return 'ai';
  return mockMode ? 'demo' : 'sample';
}
