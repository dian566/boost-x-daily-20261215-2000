// Entry for the make.fun bounty "Boost make.fun's newest posts on X"
// (boost-x-daily-20261215-2000). The entry is the posts themselves: up to
// 4 posts of our own on X (@CUNGYIOOOO), each one a quote of a different
// post from @makefunai's pool (every @makefunai post from floor post
// 2130763312912814529 on), each carrying make.fun / @makefunai and our
// play code in its own words, and a like on each pool post we answer.
// POSTS.json at the repository root names our posts; the house reads
// their reposts, quotes and likes from X and scores them. This program
// only copies POSTS.json to /output/POSTS.json and exits 0 — nothing it
// writes is scored.
//
// Node 22, standard library only, no network. Outside the grader's
// container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for /bot
// and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Sanity-check the list before copying it: the house reads POSTS.json
// from the repository itself, but a malformed file here means our own
// entry list is broken, so fail loudly instead of copying garbage.
// The copy itself stays byte for byte — the program never rewrites the
// list, so both grader runs write identical bytes.
const source = join(BOT_DIR, 'POSTS.json');
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(source, 'utf8'));
} catch (err) {
  console.error(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
const posts = (parsed as { posts?: unknown }).posts;
const postAddress = /^https:\/\/(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;
if (
  !Array.isArray(posts) ||
  posts.length > 4 ||
  posts.some((p) => typeof p !== 'string' || !postAddress.test(p)) ||
  new Set(posts).size !== posts.length
) {
  console.error(
    'POSTS.json must hold {"posts": [...]} with at most 4 distinct ' +
      'https://x.com/<handle>/status/<id> addresses',
  );
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(source, join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied to ${OUTPUT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
