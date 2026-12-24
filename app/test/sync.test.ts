import { describe, expect, it } from 'vitest';
import { afterPush, claimForUser, emptyMeta, hasStudyData, isInviteCode, isRealToken, markDirty, mergeRemote, normalizeInvite, normalizeMeta, pushItems, remainingToday, uploadAll, SYNC_KEYS } from '@/logic/sync';
import { emptyStats, normalizeStats, recordCardReview, recordQuiz, weekXp } from '@/logic/stats';
import { checkNewPassword } from '@/logic/password';

const data = { stats: { xp: 10 }, saved: ['a'], history: [], prefs: { lang: 'en' } } as const;

describe('sync queue (offline-first, last write wins)', () => {
  it('stamps changed keys and queues them once', () => {
    let m = markDirty(emptyMeta(), ['stats'], 1000);
    m = markDirty(m, ['stats', 'saved'], 1000);
    expect(m.dirty).toEqual(['stats', 'saved']);
    expect(m.at.stats).toBe(1001); // always moves forward, even within the same ms
    expect(pushItems(m, data as any)).toEqual([{ k: 'stats', v: { xp: 10 }, updatedAt: 1001 }, { k: 'saved', v: ['a'], updatedAt: 1000 }]);
  });
  it('clears the queue after the server accepts, keeps keys changed mid-flight', () => {
    let m = markDirty(emptyMeta(), ['stats', 'saved'], 1000);
    const sent = pushItems(m, data as any);
    m = markDirty(m, ['saved'], 2000); // user bookmarked again while the request was in flight
    const out = afterPush(m, sent, ['stats', 'saved'], [], [], 3000);
    expect(out.meta.dirty).toEqual(['saved']);
    expect(out.meta.lastSync).toBe(3000);
  });
  it('takes the server copy when it is newer (skipped push)', () => {
    const m = markDirty(emptyMeta(), ['stats'], 1000);
    const sent = pushItems(m, data as any);
    const out = afterPush(m, sent, [], ['stats'], [{ k: 'stats', v: { xp: 99 }, updatedAt: 5000 }]);
    expect(out.apply.stats).toEqual({ xp: 99 });
    expect(out.meta.dirty).toEqual([]);
    expect(out.meta.at.stats).toBe(5000);
  });
  it('pull on a new phone restores everything from the account', () => {
    const remote = [{ k: 'stats' as const, v: { xp: 70 }, updatedAt: 100 }, { k: 'history' as const, v: [{ id: 'h1' }], updatedAt: 100 }];
    const out = mergeRemote(emptyMeta(), remote);
    expect(out.apply).toEqual({ stats: { xp: 70 }, history: [{ id: 'h1' }] });
    expect(out.meta.dirty).toEqual([]);
  });
  it('pull keeps newer phone data and queues data the server does not have', () => {
    const m = { ...emptyMeta(), at: { stats: 500 } };
    const out = mergeRemote(m, [{ k: 'stats', v: { xp: 1 }, updatedAt: 100 }], { saved: true, history: false });
    expect(out.apply).toEqual({});
    expect(out.meta.dirty.sort()).toEqual(['saved', 'stats']);
    expect(out.meta.at.saved).toBe(1);
  });
  it('ignores unknown keys from the server and survives junk meta', () => {
    expect(mergeRemote(emptyMeta(), [{ k: 'password' as any, v: 1, updatedAt: 9 }]).apply).toEqual({});
    expect(normalizeMeta('junk')).toEqual(emptyMeta());
    expect(normalizeMeta({ owner: 'u1', dirty: ['stats', 'nope'] }).dirty).toEqual(['stats']);
  });
});

describe('accounts on this phone', () => {
  it('keeps v0.2 data (no owner) and claims it; clears data of another account', () => {
    expect(claimForUser(emptyMeta(), 'u1')).toEqual({ reset: false, meta: { ...emptyMeta(), owner: 'u1' } });
    const other = claimForUser({ ...emptyMeta(), owner: 'u1', dirty: ['stats'] }, 'u2');
    expect(other.reset).toBe(true);
    expect(other.meta).toEqual({ ...emptyMeta(), owner: 'u2' });
    expect(claimForUser({ ...emptyMeta(), owner: 'u1' }, 'u1').reset).toBe(false);
  });
  it('"create account with my saved details" uploads every key', () => {
    const m = uploadAll(emptyMeta(), 'u9', 7000);
    expect(m.owner).toBe('u9');
    expect(m.dirty).toEqual([...SYNC_KEYS]);
    expect(Object.values(m.at).every((t) => t === 7000)).toBe(true);
  });
  it('knows when there is study data worth offering to upload', () => {
    expect(hasStudyData({ history: [], saved: [], stats: emptyStats() })).toBe(false);
    expect(hasStudyData({ history: [{}], saved: [], stats: emptyStats() })).toBe(true);
    expect(hasStudyData({ stats: { ...emptyStats(), xp: 20 } })).toBe(true);
  });
  it('tells real server tokens from the demo token', () => {
    expect(isRealToken('mock-token')).toBe(false);
    expect(isRealToken(null)).toBe(false);
    expect(isRealToken('aaa.bbb.ccc')).toBe(true);
  });
});

describe('free questions left', () => {
  it('uses the server count for today, else the phone counter', () => {
    expect(remainingToday(5, { day: '2026-12-25', n: 3 }, '2026-12-25')).toBe(3);
    expect(remainingToday(5, { day: '2026-12-24', n: 0 }, '2026-12-25')).toBe(5);
    expect(remainingToday(2, null, '2026-12-25')).toBe(2);
  });
});

describe('weekly XP + stats from other phones', () => {
  const MON = Date.UTC(2026, 11, 21, 5); // Mon 2026-12-21 10:00 PKT
  it('counts quiz and flashcard XP for this PKT week only', () => {
    let s = emptyStats();
    s = recordQuiz(s, { topic: 't', title: 'T', secs: 60 }, [{ subject: 'physics', correct: true }, { subject: 'physics', correct: true }], MON - 3 * 86400e3).stats; // last week: 70
    s = recordQuiz(s, { topic: 't', title: 'T', secs: 60 }, [{ subject: 'physics', correct: true }], MON).stats; // 10 + 50 bonus
    s = recordCardReview(s, 'c1', { ease: 2.5, interval: 1, reps: 1, due: 0 } as any, MON + 86400e3); // +2
    expect(weekXp(s, MON + 2 * 86400e3)).toBe(62);
    expect(s.xp).toBe(132);
  });
  it('normalizes partial or junk stats', () => {
    const n = normalizeStats({ xp: '12', quizzes: 'x', streak: { current: 3 } });
    expect(n.xp).toBe(12);
    expect(n.quizzes).toEqual([]);
    expect(n.streak).toEqual({ current: 3, best: 0, lastDay: null });
    expect(normalizeStats(null)).toEqual(emptyStats());
  });
});

describe('change password form + invite codes', () => {
  it('validates the change-password form', () => {
    expect(checkNewPassword('', 'abcdef', 'abcdef')).toMatch(/current/);
    expect(checkNewPassword('old123', 'abc', 'abc')).toMatch(/6 characters/);
    expect(checkNewPassword('old123', 'abcdef', 'abcdeg')).toMatch(/match/);
    expect(checkNewPassword('old123', 'old123', 'old123')).toMatch(/different/);
    expect(checkNewPassword('old123', 'new456', 'new456')).toBe('');
  });
  it('normalizes invite codes', () => {
    expect(normalizeInvite('parhai-k7m 2qx')).toBe('K7M2QX');
    expect(isInviteCode('K7M2QX')).toBe(true);
    expect(isInviteCode('K7M2Q0')).toBe(false);
  });
});
