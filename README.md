# Word Wyrm — a daily word game for Reddit

Word Wyrm is a daily word game that lives inside a Reddit post. Steer the
snake with arrow keys, WASD, or a tap, eat the gold letters in order, and
spell today's chain of six words. Every word after the first starts with the
last letter of the word before it (CAT → TIGER → RIVER …), and each word
comes with a category clue. Correct letters in a row build a streak that
multiplies your points, grey letters cost a heart, and pink stars spell a
letter free. You have 3 hearts and 150 seconds to spell all six words.

Every day brings a new chain, the same for everyone. One scored round per
player per day counts: finish it to take your place on the day's leaderboard
and keep a daily streak. Replays are just for fun.

## Who it is for

- **Players** in the subreddit: open the daily post, tap Play, and spell
  today's chain. No account beyond Reddit, no downloads, no payments.
- **Moderators**: install the app and it posts a fresh game every day.

## How to play

- **Steer**: arrow keys or WASD on a computer; tap ahead of the snake or
  swipe on a phone.
- **Spell**: eat the gold letter next in the word. Decoys are grey — eating
  one costs a heart and 15 points and breaks your streak.
- **Streaks**: 5 correct letters in a row doubles letter points, 10 triples
  them.
- **Stars**: a pink star appears about every 24 seconds and spells the next
  letter free, worth 25 points.
- **Rocks**: obstacles appear from the third word. Hitting a wall, a rock,
  or yourself costs a heart.
- **Scoring**: 10 points per letter, a bonus for each finished word, and a
  time bonus if you spell all six words. Your best score is kept per day.

## Setup for moderators

1. Install Word Wyrm in your subreddit. The first daily post is created
   automatically when the app is installed.
2. A new post goes up every day at 00:05 UTC from the built-in scheduler.
3. To post a round by hand, use the subreddit menu item **Post today's
   Word Wyrm** (moderators only).
4. Posts are created by the app account. If a new post does not appear,
   check the subreddit's Mod Queue: posts from a new app account can be held
   for approval at first.

## How the daily puzzle works

The day's word chain is picked from a fixed seed for the date, so everyone
playing the same day's post gets the same six words. Results are stored in
the app's own database: one scored round per player per day, a leaderboard
for each day, and a streak for consecutive days played. Old posts keep
working — each one loads its own day's puzzle.
