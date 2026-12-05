import test from 'node:test';
import assert from 'node:assert/strict';
import { dayNumber, dateLabel, seedForDay, EPOCH_UTC } from '../src/shared/day.ts';

test('dayNumber counts days from the epoch', () => {
  assert.equal(dayNumber(EPOCH_UTC), 0);
  assert.equal(dayNumber(EPOCH_UTC + 24 * 60 * 60 * 1000), 1);
  assert.equal(dayNumber(EPOCH_UTC + 36 * 60 * 60 * 1000), 1);
  assert.equal(dayNumber(EPOCH_UTC - 1), -1);
});

test('seedForDay is deterministic and varies by day', () => {
  assert.equal(seedForDay(3), seedForDay(3));
  assert.notEqual(seedForDay(3), seedForDay(4));
  assert.ok(seedForDay(0) >= 0 && seedForDay(0) <= 0xffffffff);
});

test('dateLabel names the day', () => {
  const label = dateLabel(0);
  assert.match(label, /Sunday, December 6/);
});
