// Canvas renderer: paints the playfield, the wyrm, the tiles and the HUD
// onto a 1280x800 logical area scaled to the canvas. No game rules live
// here; it only draws the state it is given.

import {
  FIELD,
  FONT,
  GRID,
  PALETTE,
  SERIF,
} from '../../shared/rules';
import type { Tile, WorldState } from './world';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas: HTMLCanvasElement) {
  const maybeCtx = canvas.getContext('2d');
  if (!maybeCtx) {
    throw new Error('Canvas 2D is not available');
  }
  const ctx: CanvasRenderingContext2D = maybeCtx;

  function resize(): void {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  }

  function cellCenter(x: number, y: number): { px: number; py: number } {
    return {
      px: GRID.x + x * GRID.cell + GRID.cell / 2,
      py: GRID.y + y * GRID.cell + GRID.cell / 2,
    };
  }

  function drawTile(tile: Tile): void {
    const { px, py } = cellCenter(tile.x, tile.y);
    const size = GRID.cell - 10;
    const x = px - size / 2;
    const y = py - size / 2;
    if (tile.kind === 'next') {
      ctx.fillStyle = PALETTE.nextTile;
      ctx.strokeStyle = PALETTE.nextEdge;
      ctx.lineWidth = 3;
      roundRect(ctx, x, y, size, size, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.tileText;
    } else if (tile.kind === 'star') {
      ctx.fillStyle = PALETTE.starTile;
      roundRect(ctx, x, y, size, size, 9);
      ctx.fill();
      ctx.fillStyle = '#2b1030';
    } else {
      ctx.fillStyle = PALETTE.decoyTile;
      roundRect(ctx, x, y, size, size, 9);
      ctx.fill();
      ctx.fillStyle = PALETTE.tileText;
    }
    ctx.font = `700 ${Math.round(size * 0.55)}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tile.letter, px, py + 1);
  }

  function drawHud(
    state: WorldState,
    word: string,
    clue: string,
    best: number
  ): void {
    const pad = 24;
    ctx.textBaseline = 'alphabetic';

    // Chain on the left.
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 15px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('CHAIN', pad, 34);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 21px ${FONT}`;
    const chain = state.words.slice(0, state.wordIndex + 1).join(' → ');
    ctx.fillText(chain, pad, 62);

    // Clue and word slots, centred.
    const cx = FIELD.width / 2;
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 15px ${FONT}`;
    ctx.fillText(`CLUE · ${clue}`, cx, 34);
    const slot = 44;
    const gap = 8;
    const total = word.length * slot + (word.length - 1) * gap;
    let sx = cx - total / 2;
    for (let i = 0; i < word.length; i += 1) {
      const letter = word[i] ?? '';
      const done = i < state.letterIndex;
      const current = i === state.letterIndex;
      ctx.fillStyle = done ? PALETTE.nextTile : PALETTE.panel;
      ctx.strokeStyle = current ? PALETTE.nextEdge : PALETTE.panelEdge;
      ctx.lineWidth = current ? 3 : 2;
      roundRect(ctx, sx, 48, slot, slot, 8);
      ctx.fill();
      ctx.stroke();
      if (done || current) {
        ctx.fillStyle = done ? PALETTE.tileText : PALETTE.gold;
        ctx.font = `700 26px ${FONT}`;
        ctx.fillText(letter, sx + slot / 2, 48 + slot / 2 + 9);
      }
      sx += slot + gap;
    }

    // Score, hearts and clock on the right.
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 15px ${FONT}`;
    ctx.fillText('SCORE', FIELD.width - pad, 34);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 24px ${FONT}`;
    ctx.fillText(String(state.score), FIELD.width - pad, 62);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 15px ${FONT}`;
    const hearts = '♥'.repeat(Math.max(0, state.lives)) || '—';
    const seconds = Math.max(0, Math.ceil(state.timeLeft));
    const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    ctx.fillStyle = seconds <= 20 ? PALETTE.danger : PALETTE.text;
    ctx.fillText(
      `${hearts}   ${clock}   BEST ${Math.max(best, state.score)}`,
      FIELD.width - pad,
      96
    );

    // Streak line under the chain.
    if (state.streak >= 2) {
      const mult = state.streak >= 10 ? 3 : state.streak >= 5 ? 2 : 1;
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `700 17px ${FONT}`;
      ctx.fillText(
        `STREAK ${state.streak}  ·  x${mult} POINTS`,
        pad,
        96
      );
    }
  }

  function draw(
    state: WorldState,
    word: string,
    clue: string,
    best: number,
    dimmed: boolean
  ): void {
    resize();
    const scaleX = canvas.width / FIELD.width;
    const scaleY = canvas.height / FIELD.height;
    const scale = Math.min(scaleX, scaleY);
    const offsetX = (canvas.width - FIELD.width * scale) / 2;
    const offsetY = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);

    // Backdrop and panel.
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.panel;
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    roundRect(ctx, 12, 12, FIELD.width - 24, FIELD.height - 24, 16);
    ctx.fill();
    ctx.stroke();

    // Grid.
    ctx.strokeStyle = PALETTE.gridLine;
    ctx.lineWidth = 1;
    for (let x = 0; x <= GRID.cols; x += 1) {
      ctx.beginPath();
      ctx.moveTo(GRID.x + x * GRID.cell, GRID.y);
      ctx.lineTo(GRID.x + x * GRID.cell, GRID.y + GRID.rows * GRID.cell);
      ctx.stroke();
    }
    for (let y = 0; y <= GRID.rows; y += 1) {
      ctx.beginPath();
      ctx.moveTo(GRID.x, GRID.y + y * GRID.cell);
      ctx.lineTo(GRID.x + GRID.cols * GRID.cell, GRID.y + y * GRID.cell);
      ctx.stroke();
    }

    // Rocks.
    ctx.fillStyle = PALETTE.rock;
    for (const rock of state.rocks) {
      const { px, py } = cellCenter(rock.x, rock.y);
      const size = GRID.cell - 12;
      roundRect(ctx, px - size / 2, py - size / 2, size, size, 8);
      ctx.fill();
    }

    // Tiles.
    for (const tile of state.tiles) drawTile(tile);

    // The wyrm, head first.
    for (let i = state.snake.length - 1; i >= 0; i -= 1) {
      const part = state.snake[i];
      if (!part) continue;
      const { px, py } = cellCenter(part.x, part.y);
      const radius = i === 0 ? GRID.cell / 2 - 4 : GRID.cell / 2 - 7;
      ctx.fillStyle =
        i === 0
          ? PALETTE.wyrmHead
          : i % 2 === 0
            ? PALETTE.wyrmBody
            : PALETTE.wyrmBelly;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
      if (i === 0) {
        // Eyes look where the wyrm is going.
        const ex = state.dir.x * 6;
        const ey = state.dir.y * 6;
        ctx.fillStyle = '#10240f';
        ctx.beginPath();
        ctx.arc(px + ex - 7, py + ey - 6, 3.4, 0, Math.PI * 2);
        ctx.arc(px + ex + 7, py + ey - 6, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Floating score texts.
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const float of state.floats) {
      ctx.globalAlpha = Math.max(0, Math.min(1, float.life));
      ctx.fillStyle = float.color;
      ctx.font = `700 20px ${FONT}`;
      const { px, py } = cellCenter(float.x, float.y);
      ctx.fillText(float.text, px, py - (1 - float.life) * 24);
    }
    ctx.globalAlpha = 1;

    // Word banner.
    if (state.banner) {
      ctx.globalAlpha = Math.max(0, Math.min(1, state.banner.life));
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `700 30px ${SERIF}`;
      ctx.textAlign = 'center';
      ctx.fillText(state.banner.word, FIELD.width / 2, FIELD.height / 2 - 8);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `600 16px ${FONT}`;
      ctx.fillText(state.banner.sub, FIELD.width / 2, FIELD.height / 2 + 22);
      ctx.globalAlpha = 1;
    }

    drawHud(state, word, clue, best);

    // Hit flash.
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(255, 93, 77, ${state.flash * 0.22})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }

    // Dim the field when paused.
    if (dimmed) {
      ctx.fillStyle = 'rgba(14, 26, 19, 0.55)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
  }

  return { draw };
}

export type Renderer = ReturnType<typeof createRenderer>;
