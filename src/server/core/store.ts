// Redis storage for the daily game. Redis is kept per installation, so all
// keys here are per subreddit. Every key includes the day number, so each
// day's post keeps its own results.

import { redis } from '@devvit/web/server';
import type { DailyResult, LeaderboardEntry } from '../../shared/api';

const playedKey = (day: number, userId: string): string =>
  `day:${day}:played:${userId}`;
const resultKey = (day: number, userId: string): string =>
  `day:${day}:result:${userId}`;
const nameKey = (day: number, userId: string): string =>
  `day:${day}:name:${userId}`;
const scoresKey = (day: number): string => `day:${day}:scores`;
const postDayKey = (postId: string): string => `post:${postId}:day`;
const streakKey = (userId: string): string => `streak:${userId}`;

type StoredResult = {
  score: number;
  wordsDone: number;
  won: boolean;
  timePlayedMs: number;
};

type StoredStreak = {
  lastDay: number;
  count: number;
};

export async function getPostDay(postId: string): Promise<number | null> {
  const raw = await redis.get(postDayKey(postId));
  if (raw === undefined) return null;
  const day = Number.parseInt(raw, 10);
  return Number.isInteger(day) ? day : null;
}

export async function setPostDay(postId: string, day: number): Promise<void> {
  await redis.set(postDayKey(postId), String(day));
}

export async function getStreak(userId: string): Promise<number> {
  const raw = await redis.get(streakKey(userId));
  if (!raw) return 0;
  try {
    const parsed = JSON.parse(raw) as StoredStreak;
    return parsed.count;
  } catch {
    return 0;
  }
}

export async function playerCount(day: number): Promise<number> {
  return (await redis.zCard(scoresKey(day))) ?? 0;
}

export async function getLeaderboard(
  day: number,
  limit = 10
): Promise<LeaderboardEntry[]> {
  const ascending = await redis.zRange(scoresKey(day), 0, -1);
  const top = [...ascending].reverse().slice(0, limit);
  const entries: LeaderboardEntry[] = [];
  for (const { member, score } of top) {
    const [username, stored] = await Promise.all([
      redis.get(nameKey(day, member)),
      redis.get(resultKey(day, member)),
    ]);
    let wordsDone = 0;
    let won = false;
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as StoredResult;
        wordsDone = parsed.wordsDone;
        won = parsed.won;
      } catch {
        wordsDone = 0;
        won = false;
      }
    }
    entries.push({
      username: username ?? member,
      score,
      wordsDone,
      won,
    });
  }
  return entries;
}

export async function getMyResult(
  day: number,
  userId: string
): Promise<DailyResult | null> {
  const stored = await redis.get(resultKey(day, userId));
  if (!stored) return null;
  let parsed: StoredResult;
  try {
    parsed = JSON.parse(stored) as StoredResult;
  } catch {
    return null;
  }
  const [rankAsc, playersToday, streak] = await Promise.all([
    redis.zRank(scoresKey(day), userId),
    playerCount(day),
    getStreak(userId),
  ]);
  const rank =
    rankAsc === undefined ? playersToday : playersToday - rankAsc;
  return {
    score: parsed.score,
    wordsDone: parsed.wordsDone,
    won: parsed.won,
    timePlayedMs: parsed.timePlayedMs,
    streak,
    rank,
    playersToday,
  };
}

/**
 * Save a day's result. The atomic incrBy flag means only the first
 * submission counts, so double taps and replays cannot overwrite it.
 */
export async function saveResult(
  day: number,
  userId: string,
  username: string,
  score: number,
  wordsDone: number,
  won: boolean,
  timePlayedMs: number
): Promise<{ ok: true; result: DailyResult } | { ok: false }> {
  const first = (await redis.incrBy(playedKey(day, userId), 1)) === 1;
  if (!first) return { ok: false };

  const rawStreak = await redis.get(streakKey(userId));
  let streak = 1;
  if (rawStreak) {
    try {
      const prev = JSON.parse(rawStreak) as StoredStreak;
      streak = prev.lastDay === day - 1 ? prev.count + 1 : 1;
    } catch {
      streak = 1;
    }
  }
  await redis.set(
    streakKey(userId),
    JSON.stringify({ lastDay: day, count: streak })
  );
  await redis.set(
    resultKey(day, userId),
    JSON.stringify({ score, wordsDone, won, timePlayedMs })
  );
  await redis.set(nameKey(day, userId), username);
  await redis.zAdd(scoresKey(day), { member: userId, score });

  const [rankAsc, playersToday] = await Promise.all([
    redis.zRank(scoresKey(day), userId),
    playerCount(day),
  ]);
  const rank =
    rankAsc === undefined ? playersToday : playersToday - rankAsc;
  return {
    ok: true,
    result: {
      score,
      wordsDone,
      won,
      timePlayedMs,
      streak,
      rank,
      playersToday,
    },
  };
}
