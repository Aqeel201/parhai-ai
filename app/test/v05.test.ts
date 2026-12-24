import { describe, expect, it } from 'vitest';
import { classifyError, friendlyError, withTimeout } from '@/logic/errors';
import { checkDeletion, DELETED_ITEMS } from '@/logic/deletion';
import { crashDetail, CRASH_TITLE } from '@/logic/crash';
import { ApiError } from '@/api/client';

describe('friendly network errors', () => {
  it('detects timeouts', () => {
    const abort = Object.assign(new Error('The operation was aborted'), { name: 'AbortError' });
    expect(classifyError(abort)).toBe('timeout');
    expect(friendlyError(abort)).toMatchObject({ kind: 'timeout', retry: true });
    expect(friendlyError(abort).message).toMatch(/taking too long/);
  });
  it('detects no internet', () => {
    expect(classifyError(new TypeError('Network request failed'))).toBe('offline');
    expect(friendlyError(new TypeError('Failed to fetch')).message).toMatch(/No internet/);
  });
  it('server errors are busy and retryable', () => {
    expect(friendlyError(new ApiError('HTTP 502', 502))).toMatchObject({ kind: 'busy', retry: true });
  });
  it('shows the API message for 4xx, without retry for bad input', () => {
    expect(friendlyError(new ApiError('Question is too long.', 400))).toEqual({ kind: 'input', message: 'Question is too long.', retry: false });
    expect(friendlyError(new ApiError('Too many questions, please wait a minute.', 429))).toMatchObject({ kind: 'limit', retry: true });
  });
  it('unknown errors still get a kind line', () => {
    expect(friendlyError(null)).toMatchObject({ kind: 'unknown', retry: true });
  });
  it('withTimeout rejects slow promises with a timeout error', async () => {
    await expect(withTimeout(new Promise(() => {}), 20)).rejects.toMatchObject({ code: 'timeout' });
    await expect(withTimeout(Promise.resolve(7), 50)).resolves.toBe(7);
    const e = await withTimeout(new Promise(() => {}), 10).catch((x) => x);
    expect(classifyError(e)).toBe('timeout');
  });
});

describe('account deletion form', () => {
  it('needs password and DELETE', () => {
    expect(checkDeletion('', 'DELETE')).toMatch(/password/);
    expect(checkDeletion('secret12', 'delet')).toMatch(/Type DELETE/);
    expect(checkDeletion('secret12', ' delete ')).toBe('');
    expect(checkDeletion('', 'DELETE', false)).toBe('');
  });
  it('lists what is deleted', () => {
    expect(DELETED_ITEMS.join(' ')).toMatch(/account/);
    expect(DELETED_ITEMS.join(' ')).toMatch(/study group/);
  });
});

describe('crash screen', () => {
  it('keeps detail short and hides links', () => {
    const d = crashDetail(new Error('Cannot read properties of undefined (reading "x") at https://a.b/c.js ' + 'z'.repeat(300)));
    expect(d.length).toBeLessThanOrEqual(120);
    expect(d).not.toMatch(/https?:/);
    expect(crashDetail('plain')).toBe('plain');
    expect(crashDetail(42)).toBe('');
    expect(CRASH_TITLE).toMatch(/went wrong/);
  });
});
