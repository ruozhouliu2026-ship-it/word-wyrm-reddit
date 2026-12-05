import test from 'node:test';
import assert from 'node:assert/strict';
import { pickChainWords, wordsOfLength } from '../src/shared/words.ts';
import { ROUND_WORDS } from '../src/shared/rules.ts';

// A small deterministic RNG for the tests (mulberry32).
function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('every length has words', () => {
  for (const length of [3, 4, 5, 6, 7]) {
    const list = wordsOfLength(length);
    assert.ok(list.length >= 25, `length ${length} has ${list.length} words`);
    for (const entry of list) {
      assert.equal(entry.word.length, length);
      assert.ok(entry.clue.length > 0);
    }
  }
});

test('chain coverage: every last letter can start the next length', () => {
  const lengths = [3, 4, 5, 6, 7];
  for (let i = 0; i < lengths.length - 1; i += 1) {
    const from = wordsOfLength(lengths[i] ?? 0);
    const to = wordsOfLength(lengths[i + 1] ?? 0);
    const firstLetters = new Set(to.map((entry) => entry.word[0]));
    const lastLetters = new Set(
      from.map((entry) => entry.word[entry.word.length - 1])
    );
    for (const letter of lastLetters) {
      assert.ok(
        firstLetters.has(letter),
        `length ${lengths[i]} ends in ${letter}, but no length ${lengths[i + 1]} word starts with it`
      );
    }
  }
});

test('chain picker: chained, unique, right lengths', () => {
  for (let seed = 1; seed <= 200; seed += 1) {
    const chain = pickChainWords(mulberry32(seed), ROUND_WORDS);
    assert.equal(chain.length, ROUND_WORDS.length);
    const words = chain.map((entry) => entry.word);
    assert.equal(new Set(words).size, words.length, 'no repeats');
    chain.forEach((entry, i) => {
      assert.equal(entry.word.length, ROUND_WORDS[i]);
    });
    for (let i = 1; i < words.length; i += 1) {
      const prev = words[i - 1] ?? '';
      const curr = words[i] ?? '';
      assert.equal(
        curr[0],
        prev[prev.length - 1],
        `seed ${seed}: ${prev} -> ${curr} does not chain`
      );
    }
  }
});

test('chain picker: same seed gives the same chain', () => {
  const a = pickChainWords(mulberry32(42), ROUND_WORDS);
  const b = pickChainWords(mulberry32(42), ROUND_WORDS);
  assert.deepEqual(a, b);
});
