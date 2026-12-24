import { describe, expect, it } from 'vitest';
import { answerSource, AI_LABEL } from '@/logic/label';

describe('answer source label', () => {
  it('marks live Workers AI answers', () => {
    expect(answerSource({ ai: true, provider: 'cloudflare-workers-ai' }, false)).toBe('ai');
    expect(answerSource({ provider: 'cloudflare-workers-ai' }, false)).toBe('ai');
    expect(AI_LABEL).toBe('AI answer – check it yourself');
  });
  it('marks offline / busy fallbacks as samples when live AI is on', () => {
    expect(answerSource({ provider: 'mock-fallback', ai: false }, false)).toBe('sample');
    expect(answerSource({ provider: 'mock' }, false)).toBe('sample');
  });
  it('is a demo when the app has no server', () => {
    expect(answerSource({ provider: 'mock' }, true)).toBe('demo');
  });
});
describe('refusals from the live-exam filter', () => {
  it('are neither AI nor sample answers', () => {
    expect(answerSource({ provider: 'guard', ai: false, refused: true }, false)).toBe('refused');
    expect(answerSource({ provider: 'guard', ai: false }, true)).toBe('refused');
    expect(answerSource({ provider: 'cloudflare-workers-ai', ai: true, refused: true }, false)).toBe('ai');
  });
});
