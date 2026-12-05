// Input: arrow keys / WASD to steer, tap or swipe on the canvas to steer on
// touch screens, P or Escape to pause, M to mute. The controller pulls the
// latest direction out once per step.

import { GRID } from '../../shared/rules';
import type { Vec } from './world';

export type InputCallbacks = {
  onPauseKey: () => void;
  onMuteKey: () => void;
};

const KEY_DIRS: Record<string, Vec> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
  W: { x: 0, y: -1 },
  S: { x: 0, y: 1 },
  A: { x: -1, y: 0 },
  D: { x: 1, y: 0 },
};

export function createInput(
  canvas: HTMLCanvasElement,
  callbacks: InputCallbacks
) {
  let queued: Vec | null = null;
  let pointerStart: { x: number; y: number } | null = null;

  function steerTowards(cellX: number, cellY: number, head: Vec): void {
    const dx = cellX - head.x;
    const dy = cellY - head.y;
    if (dx === 0 && dy === 0) return;
    if (Math.abs(dx) >= Math.abs(dy)) {
      queued = { x: dx > 0 ? 1 : -1, y: 0 };
    } else {
      queued = { x: 0, y: dy > 0 ? 1 : -1 };
    }
  }

  function onKeyDown(event: KeyboardEvent): void {
    const dir = KEY_DIRS[event.key];
    if (dir) {
      queued = dir;
      event.preventDefault();
      return;
    }
    if (event.key === 'p' || event.key === 'P' || event.key === 'Escape') {
      callbacks.onPauseKey();
    } else if (event.key === 'm' || event.key === 'M') {
      callbacks.onMuteKey();
    }
  }

  function canvasCell(clientX: number, clientY: number): Vec {
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width / 1280;
    const scaleY = rect.height / 800;
    const scale = Math.min(scaleX, scaleY);
    const offsetX = (rect.width - 1280 * scale) / 2;
    const offsetY = (rect.height - 800 * scale) / 2;
    const px = (clientX - rect.left - offsetX) / scale;
    const py = (clientY - rect.top - offsetY) / scale;
    return {
      x: Math.floor((px - GRID.x) / GRID.cell),
      y: Math.floor((py - GRID.y) / GRID.cell),
    };
  }

  function onPointerDown(event: PointerEvent): void {
    pointerStart = { x: event.clientX, y: event.clientY };
  }

  function onPointerUp(event: PointerEvent): void {
    if (!pointerStart) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    pointerStart = null;
    const head = currentHead;
    if (!head) return;
    if (Math.hypot(dx, dy) > 24) {
      // A swipe steers in the swipe's direction.
      queued =
        Math.abs(dx) >= Math.abs(dy)
          ? { x: dx > 0 ? 1 : -1, y: 0 }
          : { x: 0, y: dy > 0 ? 1 : -1 };
      return;
    }
    // A tap steers toward the tapped cell.
    const cell = canvasCell(event.clientX, event.clientY);
    if (cell.x >= 0 && cell.x < GRID.cols && cell.y >= 0 && cell.y < GRID.rows) {
      steerTowards(cell.x, cell.y, head);
    }
  }

  // The controller sets this each frame so taps steer from the live head.
  let currentHead: Vec | null = null;

  window.addEventListener('keydown', onKeyDown);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', onPointerUp);

  return {
    setHead(head: Vec | null): void {
      currentHead = head;
    },
    takeDirection(): Vec | null {
      const dir = queued;
      queued = null;
      return dir;
    },
    destroy(): void {
      window.removeEventListener('keydown', onKeyDown);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
    },
  };
}

export type Input = ReturnType<typeof createInput>;
