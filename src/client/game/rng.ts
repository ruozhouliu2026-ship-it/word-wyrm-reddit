// A small seeded random number generator (mulberry32): the same seed gives
// the same game, which is what makes one day's puzzle identical for every
// player.

export function createRandom(seed: number): () => number {
  let a = seed | 0;
  return function random(): number {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
