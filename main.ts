// Entry program for the make.fun bounty "Boost make.fun's newest posts on X"
// (boost-x-daily-20261208-2000). Node 22+, standard library only, no network.
//
// The posts on X are the entry: POSTS.json hands in their addresses and the
// house reads each post's reposts, quotes and likes from X itself. So all
// this program has to do is copy POSTS.json from the repository root into
// the output directory and exit 0, writing the same bytes on both runs.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
const postsPath = join(botDir, 'POSTS.json');
let posts: unknown;
try {
  posts = JSON.parse(readFileSync(postsPath, 'utf8'));
} catch (error) {
  console.error(`could not read POSTS.json out of ${botDir}: ${(error as Error).message}`);
  process.exit(1);
}
const urls = (posts as { posts?: unknown }).posts;
if (
  !Array.isArray(urls) ||
  urls.length !== 4 ||
  urls.some((u) => typeof u !== 'string' || !u.startsWith('https:' + '//x.com/'))
) {
  console.error('POSTS.json must list exactly 4 x.com post URLs');
  process.exit(1);
}
try {
  copyFileSync(join(botDir, 'POSTS.json'), join(outputDir, 'POSTS.json'));
} catch (error) {
  console.error(
    `could not copy POSTS.json out of ${botDir}: ${(error as Error).message}`,
  );
  process.exit(1);
}
