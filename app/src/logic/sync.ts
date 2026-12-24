// Account sync (pure logic, unit-tested). The phone keeps its data in AsyncStorage as before; when
// signed in to a real account, each synced key (stats, saved, history, prefs) is one blob on the server.
// Rule: last write wins per key, by the time the key last changed. Changes made offline wait in a
// queue (meta.dirty, saved on the phone) and go up when the internet is back.

export const SYNC_KEYS = ['stats', 'saved', 'history', 'prefs'] as const;
export type SyncKey = (typeof SYNC_KEYS)[number];
export type SyncItem = { k: SyncKey; v: unknown; updatedAt: number };
export type SyncMeta = {
  /** Account id this phone's study data belongs to (null = data from before accounts synced, e.g. v0.2). */
  owner: string | null;
  /** When each key last changed on this phone (ms). */
  at: Partial<Record<SyncKey, number>>;
  /** Offline queue: keys changed here that the server has not accepted yet. */
  dirty: SyncKey[];
  lastSync?: number;
};
export const emptyMeta = (): SyncMeta => ({ owner: null, at: {}, dirty: [] });

export function normalizeMeta(x: unknown): SyncMeta {
  const m = (x && typeof x === 'object' ? x : {}) as Partial<SyncMeta>;
  return {
    owner: typeof m.owner === 'string' ? m.owner : null,
    at: m.at && typeof m.at === 'object' ? m.at : {},
    dirty: Array.isArray(m.dirty) ? m.dirty.filter((k): k is SyncKey => (SYNC_KEYS as readonly string[]).includes(k)) : [],
    lastSync: typeof m.lastSync === 'number' ? m.lastSync : undefined,
  };
}

/** A real server account (not the offline demo token). */
export const isRealToken = (t: string | null | undefined) => !!t && t !== 'mock-token' && t.split('.').length === 3;

export function markDirty(meta: SyncMeta, keys: SyncKey[], now = Date.now()): SyncMeta {
  if (!keys.length) return meta;
  const at = { ...meta.at };
  for (const k of keys) at[k] = Math.max(now, (at[k] ?? 0) + 1);
  return { ...meta, at, dirty: Array.from(new Set([...meta.dirty, ...keys])) };
}

/** Items to send for the keys waiting in the queue. */
export function pushItems(meta: SyncMeta, data: Record<SyncKey, unknown>): SyncItem[] {
  return meta.dirty.map((k) => ({ k, v: data[k], updatedAt: meta.at[k] ?? 1 }));
}

/**
 * After a push: keys the server applied leave the queue (unless they changed again while the request was
 * in flight). Keys it skipped had a newer copy on the server; those come back in `remote` and win.
 */
export function afterPush(meta: SyncMeta, sent: SyncItem[], applied: string[], skipped: string[], remote: SyncItem[], now = Date.now()) {
  const done = new Set<string>();
  for (const it of sent) if ((applied.includes(it.k) || skipped.includes(it.k)) && (meta.at[it.k] ?? 0) === it.updatedAt) done.add(it.k);
  const base: SyncMeta = { ...meta, dirty: meta.dirty.filter((k) => !done.has(k)), lastSync: now };
  return mergeRemote(base, remote);
}

/**
 * Merge what the server has into this phone. Returns the values to apply locally and the new meta.
 * - server newer than the phone -> take the server copy
 * - phone newer, or server has nothing -> keep the phone copy and queue it for upload
 */
export function mergeRemote(meta: SyncMeta, remote: SyncItem[], hasLocal: Partial<Record<SyncKey, boolean>> = {}) {
  const apply: Partial<Record<SyncKey, unknown>> = {};
  const at = { ...meta.at };
  let dirty = [...meta.dirty];
  const seen = new Set<string>();
  for (const r of remote) {
    if (!(SYNC_KEYS as readonly string[]).includes(r.k)) continue;
    seen.add(r.k);
    const mine = at[r.k] ?? 0;
    if (r.updatedAt > mine) {
      apply[r.k] = r.v; at[r.k] = r.updatedAt; dirty = dirty.filter((k) => k !== r.k);
    } else if (r.updatedAt < mine && !dirty.includes(r.k)) dirty.push(r.k);
  }
  for (const k of SYNC_KEYS) if (!seen.has(k) && hasLocal[k] && !dirty.includes(k)) { dirty.push(k); at[k] = at[k] ?? 1; }
  return { apply, meta: { ...meta, at, dirty } as SyncMeta };
}

/**
 * Called when someone signs in on this phone. Data owned by a different account is cleared first so two
 * people never mix progress; data with no owner (older app versions, offline use) is kept and uploaded.
 */
export function claimForUser(meta: SyncMeta, userId: string): { reset: boolean; meta: SyncMeta } {
  if (meta.owner && meta.owner !== userId) return { reset: true, meta: { ...emptyMeta(), owner: userId } };
  return { reset: false, meta: { ...meta, owner: userId } };
}

/** "Create account with my saved details": everything on the phone is newer than the (empty) new account. */
export function uploadAll(meta: SyncMeta, userId: string, now = Date.now()): SyncMeta {
  return markDirty({ ...meta, owner: userId }, [...SYNC_KEYS], now);
}

/** True when the phone holds study data worth offering to upload (v0.2 offline users). */
export function hasStudyData(x: { history?: unknown[]; saved?: unknown[]; stats?: { questions?: number; xp?: number; quizzes?: unknown[] } }): boolean {
  return (x.history?.length ?? 0) > 0 || (x.saved?.length ?? 0) > 0 || (x.stats?.questions ?? 0) > 0 || (x.stats?.xp ?? 0) > 0 || (x.stats?.quizzes?.length ?? 0) > 0;
}

/** Free questions left: the server count when we have one for today, else the phone's own counter. */
export function remainingToday(local: number, server: { day: string; n: number } | null | undefined, today: string): number {
  return server && server.day === today ? Math.max(0, server.n) : local;
}

/** Invite code typed by a friend: "parhai-ab3 xyz" -> "AB3XYZ". */
export const normalizeInvite = (c: string) => c.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^PARHAI/, '').slice(0, 6);
export const isInviteCode = (c: string) => /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/.test(c);
