// Turns any error (timeout, no internet, server busy, API message) into one friendly line + whether a retry makes sense.
export type ErrorKind = 'timeout' | 'offline' | 'busy' | 'limit' | 'auth' | 'input' | 'unknown';
export type Friendly = { kind: ErrorKind; message: string; retry: boolean };

type ErrLike = { name?: string; message?: string; status?: number; code?: string } | null | undefined;

export function classifyError(e: unknown): ErrorKind {
  const x = (e ?? {}) as ErrLike & object;
  const msg = String(x?.message || '');
  if (x?.code === 'timeout' || x?.name === 'AbortError' || x?.name === 'TimeoutError' || /abort|timed? ?out|timeout/i.test(msg)) return 'timeout';
  const status = typeof x?.status === 'number' ? x.status : 0;
  if (status === 429) return 'limit';
  if (status === 401 || status === 403) return 'auth';
  if (status >= 400 && status < 500) return 'input';
  if (status >= 500) return 'busy';
  if (x?.name === 'TypeError' || /network|failed to fetch|internet|offline|ENOTFOUND|ECONN/i.test(msg)) return 'offline';
  return 'unknown';
}

const COPY: Record<ErrorKind, string> = {
  timeout: 'The answer is taking too long. Your internet may be slow — please try again.',
  offline: 'No internet connection. Check your mobile data or Wi-Fi and try again.',
  busy: 'Parhai AI is busy right now. Please try again in a minute.',
  limit: 'Too many tries. Please wait a minute and try again.',
  auth: 'Please sign in again.',
  input: 'Something in the request was not right.',
  unknown: 'Something went wrong. Please try again.',
};

/** Message to show. API 4xx messages are written for students already, so they are shown as they are. */
export function friendlyError(e: unknown): Friendly {
  const kind = classifyError(e);
  const apiMsg = (e as ErrLike)?.status && (e as ErrLike)?.message && !/^HTTP \d+$/.test(String((e as ErrLike)?.message)) ? String((e as ErrLike)?.message) : '';
  const message = (kind === 'input' || kind === 'auth' || kind === 'limit') && apiMsg ? apiMsg : COPY[kind];
  return { kind, message, retry: kind !== 'auth' && kind !== 'input' };
}

/** Wraps a promise with a timeout that rejects with a 'timeout' error. */
export function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => { const err = new Error(`Timed out after ${ms} ms`) as Error & { code: string }; err.code = 'timeout'; reject(err); }, ms);
    p.then((v) => { clearTimeout(t); resolve(v); }, (err) => { clearTimeout(t); reject(err); });
  });
}
