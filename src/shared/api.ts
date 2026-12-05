// Types shared by the client and the server.

export type LeaderboardEntry = {
  username: string;
  score: number;
  wordsDone: number;
  won: boolean;
};

export type DailyResult = {
  score: number;
  wordsDone: number;
  won: boolean;
  timePlayedMs: number;
  streak: number;
  rank: number;
  playersToday: number;
};

export type InitResponse = {
  type: 'init';
  postId: string;
  day: number;
  dateLabel: string;
  seed: number;
  username: string | null;
  loggedIn: boolean;
  playersToday: number;
  leaderboard: LeaderboardEntry[];
  myResult: DailyResult | null;
  myStreak: number;
};

export type ResultRequest = {
  day: number;
  score: number;
  wordsDone: number;
  won: boolean;
  timePlayedMs: number;
};

export type ResultResponse = {
  type: 'result';
  result: DailyResult;
};

export type ErrorResponse = {
  status: 'error';
  message: string;
};
