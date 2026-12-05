// Creating the daily post. The day is stored against the post id, so an
// old post keeps loading its own day's puzzle.

import { reddit } from '@devvit/web/server';
import { dayNumber } from '../../shared/day';
import { setPostDay } from './store';

export const createPost = async (day: number = dayNumber()) => {
  const post = await reddit.submitCustomPost({
    title: `Word Wyrm #${day + 1}: steer the snake, spell today's chain`,
  });
  await setPostDay(post.id, day);
  return post;
};
