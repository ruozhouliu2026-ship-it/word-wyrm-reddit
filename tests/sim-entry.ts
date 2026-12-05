// Bundle entry for the headless world simulation only (tests/simulate-world.mjs).
// Not part of the app: it re-exports the game world and the rules it needs so
// esbuild can bundle them for plain Node.
export { createWorld, EVENT_WIN, EVENT_OVER } from '../src/client/game/world.ts';
export { GRID, MAX_SCORE } from '../src/shared/rules.ts';
