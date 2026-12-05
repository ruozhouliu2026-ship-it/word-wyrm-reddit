// Day numbering for the daily puzzle. Days are counted in UTC from a fixed
// launch date, so every player in every timezone gets the same puzzle on the
// same calendar day. The seed for a day is a hash of its day number, so the
// word chain is identical for everyone playing that day's post.

export const EPOCH_UTC = Date.UTC(2026, 11, 6);
const DAY_MS = 24 * 60 * 60 * 1000;

export function dayNumber(now: number = Date.now()): number {
  return Math.floor((now - EPOCH_UTC) / DAY_MS);
}

export function dateLabel(day: number): string {
  const date = new Date(EPOCH_UTC + day * DAY_MS);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** FNV-1a hash of the day number: a stable uint32 seed for the day. */
export function seedForDay(day: number): number {
  const text = `word-wyrm-day-${day}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}
