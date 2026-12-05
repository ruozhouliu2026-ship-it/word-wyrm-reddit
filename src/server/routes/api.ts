import { Hono } from 'hono';
import { context, reddit } from '@devvit/web/server';
import { dayNumber, dateLabel, seedForDay } from '../../shared/day';
import type {
  ErrorResponse,
  InitResponse,
  ResultRequest,
  ResultResponse,
} from '../../shared/api';
import {
  getLeaderboard,
  getMyResult,
  getPostDay,
  getStreak,
  playerCount,
  saveResult,
} from '../core/store';
import { validateResult } from '../core/validate';

export const api = new Hono();

api.get('/init', async (c) => {
  const { postId, userId } = context;

  if (!postId) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'No post in context' },
      400
    );
  }

  try {
    const day = (await getPostDay(postId)) ?? dayNumber();
    const [username, playersToday, leaderboard, myResult, myStreak] =
      await Promise.all([
        reddit.getCurrentUsername(),
        playerCount(day),
        getLeaderboard(day),
        userId ? getMyResult(day, userId) : Promise.resolve(null),
        userId ? getStreak(userId) : Promise.resolve(0),
      ]);

    return c.json<InitResponse>({
      type: 'init',
      postId,
      day,
      dateLabel: dateLabel(day),
      seed: seedForDay(day),
      username: username ?? null,
      loggedIn: Boolean(userId),
      playersToday,
      leaderboard,
      myResult,
      myStreak,
    });
  } catch (error) {
    console.error(`API Init Error for post ${postId}:`, error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Could not load the game' },
      400
    );
  }
});

api.post('/result', async (c) => {
  const { postId, userId } = context;

  if (!postId || !userId) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Log in to play' },
      401
    );
  }

  try {
    const body: unknown = await c.req.json();
    const validated = validateResult(body);
    if (!validated.ok) {
      return c.json<ErrorResponse>(
        { status: 'error', message: validated.message },
        400
      );
    }
    const value: ResultRequest = validated.value;

    const day = (await getPostDay(postId)) ?? dayNumber();
    if (value.day !== day) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'That result is for another day' },
        400
      );
    }

    const username = (await reddit.getCurrentUsername()) ?? 'anonymous';
    const saved = await saveResult(
      day,
      userId,
      username,
      value.score,
      value.wordsDone,
      value.won,
      value.timePlayedMs
    );
    if (!saved.ok) {
      return c.json<ErrorResponse>(
        { status: 'error', message: "You've already played today" },
        409
      );
    }

    return c.json<ResultResponse>({ type: 'result', result: saved.result });
  } catch (error) {
    console.error('Result failed', error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Could not save your result' },
      400
    );
  }
});
