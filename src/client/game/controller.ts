// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. React owns the
// screens (title, paused, game over, win) and drives this controller; the
// controller reports HUD changes and the final result back through
// callbacks.

import { BEST_KEY_FALLBACK } from './constants';
import { ROUND_WORDS, STEP } from '../../shared/rules';
import { createRandom } from './rng';
import {
  EVENT_HIT,
  EVENT_LETTER,
  EVENT_OVER,
  EVENT_STAR,
  EVENT_WIN,
  EVENT_WORD,
  EVENT_WRONG,
  createWorld,
} from './world';
import { createInput } from './input';
import { createRenderer } from './render';
import { createSound } from './sound';

export type GameStatus = 'title' | 'playing' | 'paused' | 'over' | 'won';

export type HudSnapshot = {
  score: number;
  best: number;
  lives: number;
  timeLeft: number;
  wordsDone: number;
  wordTotal: number;
  word: string;
  clue: string;
  letterIndex: number;
  streak: number;
  chain: string;
};

export type EndInfo = {
  won: boolean;
  reason: 'hearts' | 'time' | null;
  score: number;
  wordsDone: number;
  timePlayedMs: number;
};

export type GameCallbacks = {
  onHud: (hud: HudSnapshot) => void;
  onStatus: (status: GameStatus) => void;
  onEnd: (end: EndInfo) => void;
};

const MAX_FRAME = 0.25;

export function createGame(
  canvas: HTMLCanvasElement,
  seed: number,
  callbacks: GameCallbacks
) {
  // Rebuilt from the daily seed on every start, so a replay runs the
  // same chain as the scored round instead of drifting to a new one.
  // The extra reset lines the title-screen backdrop up with that chain.
  let world = createWorld(createRandom(seed));
  world.reset();
  const renderer = createRenderer(canvas);
  const sound = createSound();
  const input = createInput(canvas, {
    onPauseKey: () => {
      if (status === 'playing') pause();
      else if (status === 'paused') resume();
    },
    onMuteKey: () => {
      sound.setMuted(!sound.isMuted());
    },
  });

  let status: GameStatus = 'title';
  let best = readBest();
  let startedAt = 0;
  let ended = false;
  let raf = 0;
  let last = 0;
  let accumulator = 0;
  let lastHudJson = '';
  let destroyed = false;

  function readBest(): number {
    try {
      return (
        Number.parseInt(
          window.localStorage.getItem(BEST_KEY_FALLBACK) ?? '0',
          10
        ) || 0
      );
    } catch {
      return 0;
    }
  }

  function saveBest(value: number): void {
    try {
      window.localStorage.setItem(BEST_KEY_FALLBACK, String(value));
    } catch {
      // Storage can be off: the best then lasts this visit only.
    }
  }

  function setStatus(next: GameStatus): void {
    if (status === next) return;
    status = next;
    callbacks.onStatus(next);
  }

  function emitHud(): void {
    const hud: HudSnapshot = {
      score: world.state.score,
      best: Math.max(best, world.state.score),
      lives: world.state.lives,
      timeLeft: Math.max(0, Math.ceil(world.state.timeLeft)),
      wordsDone: world.state.wordsDone,
      wordTotal: ROUND_WORDS.length,
      word: world.currentWord(),
      clue: world.currentClue(),
      letterIndex: world.state.letterIndex,
      streak: world.state.streak,
      chain: world.chainText(),
    };
    const json = JSON.stringify(hud);
    if (json !== lastHudJson) {
      lastHudJson = json;
      callbacks.onHud(hud);
    }
  }

  function finish(won: boolean, reason: 'hearts' | 'time' | null): void {
    if (ended) return;
    ended = true;
    const timePlayedMs = Math.max(0, Math.round(performance.now() - startedAt));
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    if (won) sound.win();
    else sound.over();
    setStatus(won ? 'won' : 'over');
    callbacks.onEnd({
      won,
      reason,
      score: world.state.score,
      wordsDone: world.state.wordsDone,
      timePlayedMs,
    });
  }

  function stepOnce(): void {
    const direction = input.takeDirection();
    const events = world.step(STEP, direction);
    if (events & EVENT_WIN) {
      emitHud();
      finish(true, null);
      return;
    }
    if (events & EVENT_OVER) {
      emitHud();
      finish(false, world.state.lives <= 0 ? 'hearts' : 'time');
      return;
    }
    if (events & EVENT_WORD) sound.word();
    else if (events & EVENT_STAR) sound.star();
    else if (events & EVENT_WRONG) sound.wrong();
    else if (events & EVENT_HIT) sound.hit();
    else if (events & EVENT_LETTER) sound.letter();
    emitHud();
  }

  function frame(now: number): void {
    if (destroyed) return;
    raf = requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (status === 'playing') {
      while (accumulator >= STEP && status === 'playing') {
        stepOnce();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    const head = world.state.snake[0] ?? null;
    input.setHead(head);
    renderer.draw(
      world.state,
      world.currentWord(),
      world.currentClue(),
      best,
      status === 'paused'
    );
  }

  function onVisibility(): void {
    if (document.hidden && status === 'playing') pause();
  }
  document.addEventListener('visibilitychange', onVisibility);

  last = performance.now();
  raf = requestAnimationFrame(frame);
  emitHud();

  function start(): void {
    sound.unlock();
    world = createWorld(createRandom(seed));
    world.reset();
    accumulator = 0;
    ended = false;
    startedAt = performance.now();
    lastHudJson = '';
    setStatus('playing');
    emitHud();
  }

  function pause(): void {
    if (status !== 'playing') return;
    setStatus('paused');
  }

  function resume(): void {
    if (status !== 'paused') return;
    sound.unlock();
    last = performance.now();
    accumulator = 0;
    setStatus('playing');
  }

  function destroy(): void {
    destroyed = true;
    cancelAnimationFrame(raf);
    document.removeEventListener('visibilitychange', onVisibility);
    input.destroy();
  }

  return {
    start,
    pause,
    resume,
    destroy,
    getStatus(): GameStatus {
      return status;
    },
    isMuted(): boolean {
      return sound.isMuted();
    },
    toggleMuted(): boolean {
      sound.setMuted(!sound.isMuted());
      return sound.isMuted();
    },
  };
}

export type Game = ReturnType<typeof createGame>;
