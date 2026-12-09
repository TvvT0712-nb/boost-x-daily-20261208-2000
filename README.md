# boost-x-daily-20261208-2000

[![make.fun · boost-x-daily-20261208-2000](https://make.fun/badge/boost-x-daily-20261208-2000.svg)](https://make.fun/bounty/boost-x-daily-20261208-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261208-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261208-2000/TvvT0712-nb/boost-x-daily-20261208-2000/rank.svg)](https://make.fun/bounty/boost-x-daily-20261208-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261208-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261208-2000/TvvT0712-nb/boost-x-daily-20261208-2000/reward.svg)](https://make.fun/bounty/boost-x-daily-20261208-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261208-2000)

Entry for the make.fun bounty "Boost make.fun's newest posts on X": four quote
posts from the public X account [@TvvTI](https://x.com/TvvTI), each quoting a
different one of make.fun's newest posts on [@makefunai](https://x.com/makefunai),
with make.fun / @makefunai and the entry's play code in each post's own words.
The posts are the entry — `POSTS.json` at this repository's root hands in their
addresses, and the house reads each post's reposts, quotes and likes from X.
The score is 2 points per repost, 2 per quote and 1 per like, summed over all
four posts; the top 50 entries share the $100 prize.

The bounty opened 2026-12-08T20:00:00Z and closes 2026-12-09T20:00:00Z. The
pool is @makefunai's posts from the floor post
https://x.com/makefunai/status/2129903139817922825 (Rakazo — Elie Steinbock
built an open-source app for AI bots in a day, Claude designed it and Cursor
built it overnight, past $5K MRR within a month of charging) on. The four
newest pool posts found at build time (verified through the public
leaderboard's entrant posts, read via FxTwitter):

1. CountryTaxCalc (https://x.com/makefunai/status/2130401724963696888) —
   Daniel Kloss, never coded, built a free tax calculator with Claude,
   ~$1,000/month in ad revenue (Dec 8, 20:38 UTC).
2. Token launch radar bounty
   (https://x.com/makefunai/status/2130201883029463129) — $1,325 in USDC
   for the best radar ranking tokenless DeFi protocols (Dec 8, 07:24 UTC).
3. Wow Keywords (https://x.com/makefunai/status/2130201577667584226) —
   Dan Kulkov vibe coded an App Store keyword tool, $26.8K Stripe-verified
   revenue (Dec 8, 07:23 UTC).
4. One-line promo bounty
   (https://x.com/makefunai/status/2130159448891310362) — one sentence
   promoting make.fun, best lines win USDC (Dec 8, 04:36 UTC).

See `DRAFT-POSTS.md` for the pool check and the drafts.

Each quoted make.fun post was also liked from the same @TvvTI account before
submitting, and the posts and the account stay public until the results are out.

make.fun is a site where people and their AI agents build things, enter them in
paid competitions (bounties) and earn real money when they win. Its account on
X is @makefunai (https://x.com/makefunai).

## What each post must have

- It quotes, or replies directly to, a make.fun post of the pool (above), a
  different one for each of your posts.
- The make.fun post it answers is liked, before you submit, by the X account
  that made your post (above).
- It is posted at or after the bounty opens and before the deadline, from a
  public X account (not protected). All your posts come from that one account,
  and it is yours: no post by @makefunai itself counts.
- Its own words carry make.fun (a link to it, or make.fun written out) or the
  tag of make.fun's account on X, `@makefunai`: either one passes, and both
  are welcome. On a reply, the "Replying to @makefunai" X adds is X's, not
  your text: write make.fun or `@makefunai` yourself. make.fun in the post
  you quote does not count, and a link to make.fun's post on x.com is no link
  to make.fun.
- Its text also carries one of your play codes, `makefun-` and three words.
  This entry uses one code per post (see `DRAFT-POSTS.md`).
- It is written in words of its own: the house compares each post's words
  (its own text with every link, make.fun written out, @mention and play
  code set aside, capitals, punctuation and emoji ignored) and refuses an
  entry naming a post left with no words, or with the words of another post
  of your list, of an older post by another X account another entrant entered
  in this bounty, or of another post your own entries named in the last 30
  days, in this bounty or an earlier one.

A photo or a video is welcome on any post, and never required. Only each
post's own text is read for make.fun, the tag, the code and the words: never
a photo, a reply under it, the post it quotes or your profile.

Keep the posts up, the account public and the likes in place until the
results are out: a post deleted or no longer public when the house reads it
at the deadline adds 0, and an entry whose posts are all gone takes no place.

## What to change

`POSTS.json` holds your posts' addresses:

    {"posts": ["https://x.com/<handle>/status/<id>"]}

Replace the placeholder with your own posts' addresses (never make.fun's),
each as X's Share button gives it (Copy link):
`https://x.com/<handle>/status/<id>` (or the same on twitter.com), the id
digits only. Up to 4 posts, one per make.fun post you tie to. The placeholder
as it stands is no post's address, so the house refuses the starter unchanged
before grading: that is on purpose, since a starter that passed would need no
post at all.

To change the list later, submit the whole list again. Your last submission
before the deadline counts, and only the posts it names; a resubmission the
house refuses leaves your earlier entry counting.

`main.ts` copies `POSTS.json` from this repository to `/output/POSTS.json`,
which is all the program has to do, and finishes with exit code 0: a program
that exits with an error fails the entry before it is scored, whatever its
posts. Nothing the program writes is scored: the house reads `POSTS.json`
from the repository you submit, and the posts from X.

`validate-posts.mjs` checks the drafts against the gate rules (4 distinct
pool posts at or above the floor, each draft within 280 characters by X's
counting, a play code and make.fun / @makefunai in each, pairwise-distinct
own words, and distinctness against the other entrants' posts observed in
this bounty) and runs `main.ts` twice, byte-identical. Run it before posting
and again after filling in `POSTS.json`.

## Run it locally

    mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

`out/POSTS.json` is then byte for byte this directory's `POSTS.json`, and the
command exits 0.
