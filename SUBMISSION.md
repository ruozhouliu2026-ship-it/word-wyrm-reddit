# Devpost submission — Word Wyrm (Best Ported Daily Game)

Hackathon: Reddit's Game of the Day Hackathon (Devpost)
Track: **Best Ported Daily Game** ($6,000)
Deadline: **December 9, 2026, 10:00 CST** (December 8, 6:00 PM PT)

## What this is

Word Wyrm is a daily word game for Reddit, built with Devvit Web. Steer a
snake, eat the gold letters in order, and spell a chain of six words — each
word starts with the last letter of the one before it. Every day brings a
new chain, the same for everyone; one scored round per player per day
counts, with a leaderboard and a daily streak.

## This is a port — and I own the original

This project is a port of my own original game **Word Wyrm**, which I built
and own outright:

- Original: https://github.com/ruozhouliu2026-ship-it/word-wyrm (MIT)
- First released December 3, 2026, as an entry in a make.fun word-game
  bounty, where it was submitted under the name "Incisive Oscillator".

The Reddit version is a new Devvit Web app, substantially rebuilt for daily
play on Reddit: a date-seeded daily puzzle (one chain per day, identical for
all players), one scored round per player per day enforced on the server, a
per-day leaderboard and streaks in Redis, a daily post from the Devvit
scheduler, and a splash screen plus expanded game view that fit Reddit's
feed. The game itself — snake spelling a chained word list — is my own IP,
ported by me.

## How the daily loop works

1. A new post goes up every day at 00:05 UTC (scheduler), or by hand from
   the moderator menu. The day is stored against the post, so old posts keep
   their own puzzle.
2. The feed shows a light splash: today's date, the puzzle number, how many
   people have played, and your streak. Tap to open the game.
3. You get one scored round: 3 hearts, 150 seconds, six chained words.
   Correct letters in a row build a streak (x2 from 5, x3 from 10).
4. Your result is saved on the server (first submission counts; the server
   checks the score against what the rules allow). The day's leaderboard
   and your streak are shown at the end. Replays are just for fun.

## Files in this repo

- `devvit.json` — app name, entrypoints (splash + game), server, menu,
  install trigger, daily scheduler.
- `src/client/` — React splash and game views, plus the canvas game
  (world rules, renderer, input, sound).
- `src/server/` — Hono server: `/api/init` and `/api/result`, post
  creation, install trigger, daily scheduler; Redis storage.
- `src/shared/` — day numbering and daily seed, the word lists and chain
  picker, game rules, API types.
- `README.md` — the player and moderator guide Reddit asks for.

## Demo plan (under 1 minute)

1. The daily post in the feed: splash with today's date and player count.
2. Tap Play: the game opens, the snake spells the first word of the chain.
3. Finish a word: the chain banner, the streak multiplier, the score.
4. End screen: the saved result, rank, streak, and today's leaderboard.

## To fill in at submission time (needs liu's accounts)

- Devpost account: free, registered by liu.
- Reddit developer account: free, registered by liu; then `npx devvit login`.
- App listing link: `https://developers.reddit.com/apps/word-wyrm`
  (live after the app is registered).
- Demo post link: from the public test subreddit (under 200 members),
  after playtesting and installing the app there.
- Public code repository: this repo (push to GitHub under
  ruozhouliu2026-ship-it when ready).

## Pre-submit checklist for liu

1. [ ] Register free Devpost + Reddit developer accounts.
2. [ ] `npx devvit login`, then `npm run dev` — playtest in the test
       subreddit (phone + computer, logged in and logged out).
3. [ ] `npm run deploy`, install on the test subreddit, create the demo
       post from the menu, check the Mod Queue.
4. [ ] Record the demo video (< 1 minute, per the plan above).
5. [ ] Submit on Devpost before Dec 9, 10:00 CST, noting that the game is
       a port of your own Word Wyrm.
