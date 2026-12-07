// The client is never trusted: a submitted result has to fit what the
// rules allow before it is stored.

import { MAX_SCORE, MIN_TIME_MS, ROUND_WORDS } from '../../shared/rules';
import type { ResultRequest } from '../../shared/api';

type Validated =
  | { ok: true; value: ResultRequest }
  | { ok: false; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function validateResult(body: unknown): Validated {
  if (!isRecord(body)) {
    return { ok: false, message: 'That result looks incomplete' };
  }
  const { day, score, wordsDone, won, timePlayedMs } = body;
  if (
    typeof day !== 'number' ||
    !Number.isInteger(day) ||
    day < 0 ||
    typeof score !== 'number' ||
    !Number.isInteger(score) ||
    score < 0 ||
    score > MAX_SCORE ||
    typeof wordsDone !== 'number' ||
    !Number.isInteger(wordsDone) ||
    wordsDone < 0 ||
    wordsDone > ROUND_WORDS.length ||
    typeof won !== 'boolean' ||
    typeof timePlayedMs !== 'number' ||
    !Number.isInteger(timePlayedMs) ||
    timePlayedMs < 0
  ) {
    return { ok: false, message: 'That result looks incomplete' };
  }
  if (won && wordsDone !== ROUND_WORDS.length) {
    return { ok: false, message: 'That result looks incomplete' };
  }
  // The minimum time only guards wins: a loss can legitimately end in
  // seconds (three quick wall hits), and it still has to save.
  if (won && timePlayedMs < MIN_TIME_MS) {
    return { ok: false, message: 'That result looks incomplete' };
  }
  return {
    ok: true,
    value: { day, score, wordsDone, won, timePlayedMs },
  };
}
