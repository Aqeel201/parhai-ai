// Calendar days in Pakistan time (PKT = UTC+5, no daylight saving). Pure functions, easy to test.
export const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** "YYYY-MM-DD" of the PKT calendar day that contains `now`. */
export function dayKey(now: number | Date = Date.now()): string {
  const t = typeof now === 'number' ? now : now.getTime();
  return new Date(t + PKT_OFFSET_MS).toISOString().slice(0, 10);
}
/** Day key `n` days after (or before, if negative) the given day key. */
export function addDays(key: string, n: number): string {
  const t = Date.parse(key + 'T00:00:00Z') + n * DAY_MS;
  return new Date(t).toISOString().slice(0, 10);
}
/** Whole days from day key a to day key b (b - a). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / DAY_MS);
}
/** Monday-first index (0 = Mon … 6 = Sun) of a day key. */
export function weekdayMon0(key: string): number {
  return (new Date(key + 'T00:00:00Z').getUTCDay() + 6) % 7;
}
/** The 7 day keys (Mon..Sun) of the PKT week that contains `now`. */
export function weekKeys(now: number | Date = Date.now()): string[] {
  const today = dayKey(now);
  const monday = addDays(today, -weekdayMon0(today));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}
/** Milliseconds until the next PKT midnight (when the free-question counter resets). */
export function msUntilPktMidnight(now: number = Date.now()): number {
  const next = Date.parse(addDays(dayKey(now), 1) + 'T00:00:00Z') - PKT_OFFSET_MS;
  return next - now;
}
