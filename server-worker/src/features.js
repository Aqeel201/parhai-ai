// Pure helpers for v0.4 features: sync keys, weekly XP, study-group codes, refusal detection.

/** Keys the app may sync. Each is one JSON blob, last write wins per key. */
export const SYNC_KEYS = ['stats', 'saved', 'history', 'prefs'];
export const MAX_SYNC_BYTES = 400 * 1024; // per key
export const MAX_GROUP_MEMBERS = 30;
export const MAX_GROUPS_PER_USER = 5;
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O, 1/I/L

export function makeCode(rand = () => crypto.getRandomValues(new Uint32Array(1))[0]) {
  let s = '';
  for (let i = 0; i < 6; i++) s += CODE_ALPHABET[rand() % CODE_ALPHABET.length];
  return s;
}
export const normalizeCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^PARHAI/, '').slice(0, 6);
export const isCode = (c) => new RegExp(`^[${CODE_ALPHABET}]{6}$`).test(c);

/** Monday (YYYY-MM-DD) of the week that `now` falls in, in Pakistan time (UTC+5). */
export function pkWeek(now = new Date()) {
  const d = new Date(now.getTime() + 5 * 3600_000);
  const dow = (d.getUTCDay() + 6) % 7; // 0 = Monday
  d.setUTCDate(d.getUTCDate() - dow);
  return d.toISOString().slice(0, 10);
}
const addDays = (key, n) => { const d = new Date(key + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** XP earned this week, from the app's synced stats: days[day].xp when present, else quiz XP by day. */
export function weekXpFromStats(stats, week) {
  if (!stats || typeof stats !== 'object') return 0;
  const keys = Array.from({ length: 7 }, (_, i) => addDays(week, i));
  const days = stats.days && typeof stats.days === 'object' ? stats.days : {};
  let xp = 0, haveDayXp = false;
  for (const k of keys) { const v = Number(days[k]?.xp); if (Number.isFinite(v)) { xp += v; haveDayXp = true; } }
  if (!haveDayXp && Array.isArray(stats.quizzes)) {
    for (const q of stats.quizzes) if (keys.includes(q?.day)) xp += Number(q.xp) || 0;
  }
  return Math.max(0, Math.min(Math.round(xp), 100000));
}

/** True when the model declined (unsafe topic / live-exam cheating), so the answer must not use quota. */
export function isRefusal(a) {
  if (!a) return false;
  const text = [a.answer, ...(Array.isArray(a.steps) ? a.steps.map((s) => `${s?.title || ''} ${s?.text || ''}`) : [])].join(' ');
  return /\b(i\s*(?:can(?:no|')?t|cannot|am unable to|won'?t)\s+help with (?:that|this)|i\s*(?:can(?:no|')?t|cannot) (?:fulfill|assist with) (?:this|that|your) request)\b/i.test(text) || a.refused === true;
}

/** First name + initial only, never email: "Ayesha Khan" -> "Ayesha K." */
export function displayNameOf(name, wanted) {
  const raw = String(wanted || '');
  const w = /@|\d{5,}/.test(raw) ? '' : raw.replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 24);
  if (w) return w;
  const parts = String(name || 'Student').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'Student';
  return parts.length > 1 ? `${parts[0].slice(0, 20)} ${parts[1][0].toUpperCase()}.` : parts[0].slice(0, 24);
}
