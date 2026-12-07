import './index.css';

import { StrictMode, useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ROUND_WORDS } from '../shared/rules';
import type {
  DailyResult,
  ErrorResponse,
  InitResponse,
  ResultResponse,
} from '../shared/api';
import {
  createGame,
  type EndInfo,
  type Game,
  type GameStatus,
  type HudSnapshot,
} from './game/controller';

async function loadGame(): Promise<InitResponse> {
  const res = await fetch('/api/init');
  const body = (await res.json()) as InitResponse | ErrorResponse;
  if (!res.ok) {
    throw new Error((body as ErrorResponse).message ?? 'Could not load');
  }
  return body as InitResponse;
}

async function sendResult(
  day: number,
  end: EndInfo
): Promise<ResultResponse> {
  const res = await fetch('/api/result', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      day,
      score: end.score,
      wordsDone: end.wordsDone,
      won: end.won,
      timePlayedMs: end.timePlayedMs,
    }),
  });
  const body = (await res.json()) as ResultResponse | ErrorResponse;
  if (!res.ok) {
    throw new Error((body as ErrorResponse).message ?? 'Could not save');
  }
  return body as ResultResponse;
}

type SubmitState =
  | 'idle'
  | 'saving'
  | 'saved'
  | 'already'
  | 'failed'
  | 'logged-out'
  | 'fun';

export const App = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gameRef = useRef<Game | null>(null);
  const initRef = useRef<InitResponse | null>(null);
  const replayRef = useRef(false);
  const [init, setInit] = useState<InitResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [status, setStatus] = useState<GameStatus>('title');
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [end, setEnd] = useState<EndInfo | null>(null);
  const [result, setResult] = useState<DailyResult | null>(null);
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [muted, setMuted] = useState(false);
  const [replay, setReplay] = useState(false);

  useEffect(() => {
    initRef.current = init;
  }, [init]);

  useEffect(() => {
    loadGame()
      .then((data) => {
        setInit(data);
        if (data.myResult) {
          setResult(data.myResult);
          setSubmitState('already');
        }
      })
      .catch((err: unknown) => {
        setLoadError(
          err instanceof Error ? err.message : 'Could not load the game'
        );
      });
  }, []);

  const handleEnd = useCallback((info: EndInfo) => {
    setEnd(info);
    const current = initRef.current;
    if (!current) return;
    if (replayRef.current) {
      setSubmitState('fun');
      return;
    }
    if (current.myResult) {
      setSubmitState('already');
      return;
    }
    if (!current.loggedIn) {
      setSubmitState('logged-out');
      return;
    }
    setSubmitState('saving');
    sendResult(current.day, info)
      .then((saved) => {
        setResult(saved.result);
        setSubmitState('saved');
        return loadGame();
      })
      .then((fresh) => {
        initRef.current = fresh;
        setInit(fresh);
      })
      .catch(() => {
        setSubmitState('failed');
      });
  }, []);

  // Create the game once: init reloads after a save (fresh leaderboard),
  // and recreating then would swap the finished board behind the end
  // screen for a fresh one.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!init || !canvas || gameRef.current) return;
    const game = createGame(canvas, init.seed, {
      onHud: setHud,
      onStatus: setStatus,
      onEnd: handleEnd,
    });
    gameRef.current = game;
    setMuted(game.isMuted());
  }, [init, handleEnd]);

  useEffect(
    () => () => {
      gameRef.current?.destroy();
      gameRef.current = null;
    },
    []
  );

  const play = useCallback((forFun: boolean) => {
    replayRef.current = forFun;
    setReplay(forFun);
    setEnd(null);
    setSubmitState(forFun ? 'fun' : 'idle');
    gameRef.current?.start();
  }, []);

  const retrySave = useCallback(() => {
    const current = initRef.current;
    if (!current || !end) return;
    setSubmitState('saving');
    sendResult(current.day, end)
      .then((saved) => {
        setResult(saved.result);
        setSubmitState('saved');
        return loadGame();
      })
      .then((fresh) => {
        initRef.current = fresh;
        setInit(fresh);
      })
      .catch(() => {
        setSubmitState('failed');
      });
  }, [end]);

  const togglePause = useCallback(() => {
    const game = gameRef.current;
    if (!game) return;
    if (game.getStatus() === 'playing') game.pause();
    else if (game.getStatus() === 'paused') game.resume();
  }, []);

  const toggleMute = useCallback(() => {
    const game = gameRef.current;
    if (!game) return;
    setMuted(game.toggleMuted());
  }, []);

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#0e1a13] px-4 text-[#f2f5e9]">
        <h1 className="text-2xl font-bold">🐍 Word Wyrm</h1>
        <p className="text-center text-[#9db39a]">{loadError}</p>
        <button
          className="rounded-full bg-[#d93900] px-6 py-2 font-semibold text-white"
          onClick={() => window.location.reload()}
        >
          Try again
        </button>
      </div>
    );
  }

  if (!init) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#0e1a13] text-[#f2f5e9]">
        <h1 className="text-2xl font-bold">🐍 Word Wyrm</h1>
        <p className="text-[#9db39a]">Loading today’s puzzle…</p>
      </div>
    );
  }

  const alreadyPlayed = init.myResult !== null;
  const showTitle = status === 'title';
  const showPaused = status === 'paused';
  const showEnd = status === 'over' || status === 'won';

  return (
    <div className="flex min-h-screen flex-col items-center bg-[#0e1a13] text-[#f2f5e9]">
      <div className="w-full max-w-[1100px] px-2 py-2">
        <div className="mb-2 flex items-center justify-between px-1">
          <p className="text-sm font-semibold text-[#9db39a]">
            Word Wyrm #{init.day + 1} · {init.dateLabel}
          </p>
          <div className="flex gap-2">
            <button
              className="rounded-full bg-[#182619] px-3 py-1 text-sm text-[#f2f5e9]"
              onClick={toggleMute}
            >
              {muted ? '🔇 Muted' : '🔊 Sound'}
            </button>
            {status === 'playing' || status === 'paused' ? (
              <button
                className="rounded-full bg-[#182619] px-3 py-1 text-sm text-[#f2f5e9]"
                onClick={togglePause}
              >
                {status === 'paused' ? '▶ Resume' : '⏸ Pause'}
              </button>
            ) : null}
          </div>
        </div>

        <div className="relative aspect-[1280/800] w-full overflow-hidden rounded-xl">
          <canvas ref={canvasRef} className="h-full w-full" />

          {showTitle && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0e1a13]/85 px-4 text-center">
              <h1 className="text-4xl font-bold">🐍 Word Wyrm</h1>
              <p className="max-w-[480px] text-[#f2f5e9]">
                Steer the snake with arrow keys, WASD, or a tap — eat the gold
                letters in order to spell today’s chain of six words. Each
                word starts where the last one ended.
              </p>
              <p className="text-sm text-[#9db39a]">
                3 hearts · 150 seconds · grey letters cost a heart · pink
                stars spell a letter free
              </p>
              {alreadyPlayed && init.myResult ? (
                <p className="font-semibold text-[#ffd94d]">
                  You already played today — {init.myResult.score} points
                  {init.myResult.won ? ', chain complete!' : ''}
                </p>
              ) : null}
              <button
                className="rounded-full bg-[#d93900] px-8 py-3 text-lg font-semibold text-white transition-colors hover:bg-[#c23300]"
                onClick={() => play(alreadyPlayed)}
              >
                {alreadyPlayed ? 'Play again for fun' : '▶ Play today’s chain'}
              </button>
              {!init.loggedIn && (
                <p className="text-xs text-[#9db39a]">
                  Log in to Reddit to save your score and keep a streak.
                </p>
              )}
            </div>
          )}

          {showPaused && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0e1a13]/85 px-4 text-center">
              <h2 className="text-3xl font-bold">Paused</h2>
              <p className="text-[#9db39a]">
                {hud ? `Score ${hud.score} · ${hud.wordsDone} of ${hud.wordTotal} words` : ''}
              </p>
              <button
                className="rounded-full bg-[#d93900] px-8 py-3 text-lg font-semibold text-white"
                onClick={togglePause}
              >
                ▶ Resume
              </button>
            </div>
          )}

          {showEnd && end && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 overflow-y-auto bg-[#0e1a13]/90 px-4 py-6 text-center">
              <h2 className="text-3xl font-bold">
                {end.won ? '🎉 Chain complete!' : 'Game over'}
              </h2>
              <p className="text-lg">
                Score <span className="font-bold text-[#ffd94d]">{end.score}</span>
                {' · '}
                {end.wordsDone} of {ROUND_WORDS.length} words
                {end.won ? '' : end.reason === 'time' ? ' · time ran out' : ' · out of hearts'}
              </p>
              {submitState === 'saving' && (
                <p className="text-[#9db39a]">Saving your result…</p>
              )}
              {submitState === 'saved' && result && (
                <p className="font-semibold text-[#8be04e]">
                  Saved! Rank #{result.rank} of {result.playersToday} today
                  {result.streak > 1 ? ` · ${result.streak}-day streak 🔥` : ''}
                </p>
              )}
              {submitState === 'already' && (
                <p className="text-[#9db39a]">
                  Your first result of the day is the one that counts — this
                  run was just for fun.
                </p>
              )}
              {submitState === 'logged-out' && (
                <p className="text-[#9db39a]">
                  Log in to Reddit to save your score and keep a streak.
                </p>
              )}
              {submitState === 'failed' && (
                <div className="flex flex-col items-center gap-2">
                  <p className="text-[#ff5d4d]">
                    Couldn’t save your result.
                  </p>
                  <button
                    className="rounded-full bg-[#182619] px-5 py-2 text-sm font-semibold"
                    onClick={retrySave}
                  >
                    Try saving again
                  </button>
                </div>
              )}
              {init.leaderboard.length > 0 && (
                <div className="w-full max-w-[360px] rounded-xl bg-[#182619] p-3 text-left">
                  <p className="mb-1 text-sm font-semibold text-[#9db39a]">
                    TODAY’S LEADERBOARD
                  </p>
                  {init.leaderboard.slice(0, 5).map((entry, i) => (
                    <p key={`${entry.username}-${i}`} className="text-sm">
                      {i + 1}. {entry.username} — {entry.score}
                      {entry.won ? ' ✅' : ''}
                    </p>
                  ))}
                </div>
              )}
              <button
                className="rounded-full bg-[#d93900] px-8 py-3 text-lg font-semibold text-white"
                onClick={() => play(true)}
              >
                ↻ Play again for fun
              </button>
            </div>
          )}
        </div>

        <p className="mt-2 text-center text-xs text-[#9db39a]">
          Word Wyrm — a port of an original word game by Ruofan Liu. One
          scored round per day; replays are just for fun.
          {replay ? ' (Playing for fun — this round won’t be saved.)' : ''}
        </p>
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
