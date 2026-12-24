// Offline "AI" for the mock mode: pick the worked solution whose keywords best match the question.
export type Matchable = { id: string; keywords: string[] };

export function normalise(text: string): string {
  return text.toLowerCase()
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/[’'`]/g, '')
    .replace(/[^a-z0-9^+\-*/=.\u0600-\u06FF ]+/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
/** Score = sum over keywords found (multi-word keywords count more). */
export function scoreMatch(question: string, keywords: string[]): number {
  const q = ' ' + normalise(question) + ' ';
  let score = 0;
  for (const k of keywords) {
    const nk = normalise(k);
    if (!nk) continue;
    const words = nk.split(' ').length;
    if (q.includes(' ' + nk + ' ') || (nk.length > 4 && q.includes(nk))) score += words > 1 ? 2 * words : 1;
  }
  return score;
}
export function bestMatch<T extends Matchable>(question: string, items: T[], minScore = 1): T | null {
  let best: T | null = null, bestScore = 0;
  for (const it of items) {
    const sc = scoreMatch(question, it.keywords);
    if (sc > bestScore) { best = it; bestScore = sc; }
  }
  return bestScore >= minScore ? best : null;
}
