// The game's tuning numbers, shared by the client and the server so the
// server can check a submitted score against what the rules allow.

export const FIELD = { width: 1280, height: 800 };
export const GRID = { cols: 18, rows: 11, cell: 56, x: 136, y: 158 };
export const STEP = 1 / 60;

export const WYRM = {
  startLength: 3,
  tickStart: 0.2,
  tickMin: 0.11,
  tickPerWord: 0.012,
};

export const LIVES = 3;
export const ROUND_WORDS = [3, 4, 5, 5, 6, 7];
export const CLOCK = { start: 150, wordBonus: 12 };

export const SCORE = {
  letter: 10,
  wordBase: 40,
  wordPerLetter: 10,
  star: 25,
  wrongPenalty: 15,
};

export const STREAK = { doubleAt: 5, tripleAt: 10 };
export const DECOYS = 3;
export const STAR_EVERY_SECONDS = 24;

/**
 * The most a round can ever score, with room to spare: 30 letters at up to
 * x3 (770), six word bonuses (540), a few stars (75) and the time bonus on a
 * win (300) add up to about 1,685. Anything above 2,500 did not come from
 * playing the round.
 */
export const MAX_SCORE = 2500;
/** A full round takes at least this long even played perfectly. */
export const MIN_TIME_MS = 15000;

export const PALETTE = {
  backdrop: '#0e1a13',
  panel: '#182619',
  panelEdge: '#2c4429',
  grid: '#1a2d1e',
  gridLine: '#223626',
  wyrmHead: '#8be04e',
  wyrmBody: '#3fae5a',
  wyrmBelly: '#2b7a45',
  tile: '#f4ead2',
  tileText: '#1d2418',
  nextTile: '#ffd94d',
  nextEdge: '#ff9d2e',
  decoyTile: '#c9d4c2',
  starTile: '#ff7ad9',
  rock: '#5b6470',
  text: '#f2f5e9',
  muted: '#9db39a',
  danger: '#ff5d4d',
  gold: '#ffd94d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const SERIF = 'Georgia, "Times New Roman", serif';
