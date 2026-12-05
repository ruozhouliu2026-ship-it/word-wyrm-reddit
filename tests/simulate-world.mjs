// Headless play-through of the real game world: a greedy bot steers the wyrm
// toward the next letter with BFS pathfinding, over many daily seeds. It
// proves the game is winnable, that scores stay under the server's MAX_SCORE
// ceiling, and that no seed crashes or hangs.
//
// Run:
//   npx -y esbuild tests/sim-entry.ts --bundle --format=esm --platform=node --outfile=/tmp/wyrm-sim.mjs
//   node tests/simulate-world.mjs

import { createWorld, GRID, MAX_SCORE } from '/tmp/wyrm-sim.mjs';

function mulberry32(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DIRS = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

const key = (x, y) => `${x},${y}`;

/** Shortest path (cells after start, goal included) or null. */
function bfs(start, goal, blocked, avoid) {
  const seen = new Set([key(start.x, start.y)]);
  const queue = [[start]];
  while (queue.length > 0) {
    const path = queue.shift();
    const cell = path[path.length - 1];
    if (cell.x === goal.x && cell.y === goal.y) return path.slice(1);
    for (const d of DIRS) {
      const next = { x: cell.x + d.x, y: cell.y + d.y };
      if (next.x < 0 || next.x >= GRID.cols || next.y < 0 || next.y >= GRID.rows) continue;
      const k = key(next.x, next.y);
      if (seen.has(k) || blocked.has(k) || avoid.has(k)) continue;
      seen.add(k);
      queue.push([...path, next]);
    }
  }
  return null;
}

function playOne(seed) {
  const world = createWorld(mulberry32(seed));
  const state = world.state;
  let dir = { x: 1, y: 0 };
  let steps = 0;
  const maxSteps = 60 * 400; // 400 s of simulated time, hard stop
  while (!state.won && !state.over && steps < maxSteps) {
    const head = state.snake[0];
    const target = state.tiles.find((t) => t.kind === 'next');
    if (head && target) {
      const blocked = new Set();
      for (const rock of state.rocks) blocked.add(key(rock.x, rock.y));
      for (let i = 0; i < state.snake.length - 1; i += 1) {
        blocked.add(key(state.snake[i].x, state.snake[i].y));
      }
      const decoys = new Set(
        state.tiles.filter((t) => t.kind === 'decoy').map((t) => key(t.x, t.y))
      );
      let path = bfs(head, target, blocked, decoys);
      if (!path) path = bfs(head, target, blocked, new Set());
      if (path && path.length > 0) {
        const next = path[0];
        dir = { x: Math.sign(next.x - head.x), y: Math.sign(next.y - head.y) };
      } else {
        // No path: pick any direction that does not die on the next cell.
        const current = state.dir;
        const safe = DIRS.find((d) => {
          if (d.x === -current.x && d.y === -current.y) return false;
          const nx = head.x + d.x;
          const ny = head.y + d.y;
          if (nx < 0 || nx >= GRID.cols || ny < 0 || ny >= GRID.rows) return false;
          if (blocked.has(key(nx, ny))) return false;
          return true;
        });
        if (safe) dir = safe;
      }
    }
    world.step(1 / 60, dir);
    steps += 1;
  }
  return {
    seed,
    won: state.won,
    over: state.over,
    score: state.score,
    wordsDone: state.wordsDone,
    lives: state.lives,
    timeLeft: Math.round(state.timeLeft),
    steps,
    hung: steps >= maxSteps,
  };
}

const N = 60;
const results = [];
for (let seed = 1; seed <= N; seed += 1) {
  results.push(playOne(seed));
}

const wins = results.filter((r) => r.won).length;
const losses = results.filter((r) => r.over && !r.won);
const lostHearts = losses.filter((r) => r.lives <= 0).length;
const lostTime = losses.filter((r) => r.lives > 0).length;
const hung = results.filter((r) => r.hung).length;
const maxScore = Math.max(...results.map((r) => r.score));
const minScore = Math.min(...results.map((r) => r.score));
const avgWords = (
  results.reduce((sum, r) => sum + r.wordsDone, 0) / N
).toFixed(2);
const overMax = results.filter((r) => r.score > MAX_SCORE);

console.log(`games: ${N}`);
console.log(`won: ${wins} (${((wins / N) * 100).toFixed(0)}%)`);
console.log(`lost: ${losses.length} (hearts ${lostHearts}, time ${lostTime})`);
console.log(`hung (hit step cap): ${hung}`);
console.log(`score: min ${minScore}, max ${maxScore}, server ceiling ${MAX_SCORE}`);
console.log(`avg words spelled: ${avgWords} / 6`);
console.log(`scores over ceiling: ${overMax.length}`);
if (overMax.length > 0) console.log(overMax);

const failed = hung > 0 || overMax.length > 0 || wins === 0;
if (failed) {
  console.error('SIMULATION FAILED');
  process.exit(1);
}
console.log('SIMULATION OK: winnable, no hangs, all scores within the server ceiling.');
