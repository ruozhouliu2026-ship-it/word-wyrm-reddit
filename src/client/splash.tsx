import './index.css';

import { useEffect, useState } from 'react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { requestExpandedMode } from '@devvit/web/client';
import type { ErrorResponse, InitResponse } from '../shared/api';

async function loadGame(): Promise<InitResponse> {
  const res = await fetch('/api/init');
  const body = (await res.json()) as InitResponse | ErrorResponse;
  if (!res.ok) {
    throw new Error((body as ErrorResponse).message ?? 'Could not load');
  }
  return body as InitResponse;
}

export const Splash = () => {
  const [data, setData] = useState<InitResponse | null>(null);

  useEffect(() => {
    loadGame().then(setData).catch(() => setData(null));
  }, []);

  const played = data?.myResult ?? null;

  return (
    <div className="flex relative flex-col justify-center items-center min-h-screen gap-3 px-4 py-6 bg-[#0e1a13] text-[#f2f5e9]">
      <p className="text-xs font-semibold tracking-[0.25em] text-[#9db39a]">
        A DAILY WORD GAME
      </p>
      <h1 className="text-4xl font-bold text-center">🐍 Word Wyrm</h1>
      <p className="text-base text-center text-[#9db39a]">
        {data ? `${data.dateLabel} · Puzzle #${data.day + 1}` : 'Today’s puzzle'}
      </p>
      <p className="text-sm text-center max-w-[420px] text-[#f2f5e9]">
        Steer the snake, eat the gold letters in order, and spell today’s
        chain — six words, each one starting where the last one ended.
      </p>
      {data && data.playersToday > 0 && (
        <p className="text-sm text-[#ffd94d]">
          {data.playersToday} {data.playersToday === 1 ? 'player' : 'players'}{' '}
          today
          {data.myStreak > 0 ? ` · your streak: ${data.myStreak} 🔥` : ''}
        </p>
      )}
      <div className="flex items-center justify-center mt-2">
        <button
          className="flex items-center justify-center bg-[#d93900] text-white h-11 rounded-full cursor-pointer px-6 text-base font-semibold transition-colors hover:bg-[#c23300]"
          onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
        >
          {played
            ? `You scored ${played.score} — see your result`
            : 'Play today’s chain'}
        </button>
      </div>
      {data && !data.loggedIn && (
        <p className="text-xs text-center text-[#9db39a]">
          Log in to Reddit to save your score and keep a streak.
        </p>
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
