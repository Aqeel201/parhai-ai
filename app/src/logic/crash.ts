// Friendly crash screen text. Technical detail is shown small and short, never a stack trace.
export function crashDetail(e: unknown): string {
  const m = e instanceof Error ? e.message : typeof e === 'string' ? e : '';
  return m.replace(/\s+/g, ' ').replace(/https?:\/\/\S+/g, '[link]').slice(0, 120);
}
export const CRASH_TITLE = 'Oops, something went wrong';
export const CRASH_TEXT = 'Parhai AI hit a problem on this screen. Your progress is saved on your phone. Tap Try again, or go back to Home.';
