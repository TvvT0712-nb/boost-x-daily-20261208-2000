// validate-posts.mjs — gate checks for the boost-x-daily-20261208-2000 entry.
// Node 22+, standard library only. No network, no secrets.
// Run from the entry directory:  node validate-posts.mjs
// Exit 0 only when every check passes.
//
// What it checks:
//  1. DRAFT-POSTS.md holds exactly 4 "## Post N" sections, each with a pool
//     URL, a play-code line and a fenced draft-text block.
//  2. Every pool-post id is >= the floor post id (BigInt compare).
//  3. The 4 pool ids are distinct.
//  4. Every draft is <= 280 chars raw AND <= 280 chars by X's counting
//     (each URL counts as 23 characters; "make.fun" written out is counted
//     as a URL too, to stay conservative).
//  5. Every draft carries one of this bounty's 4 play codes, exactly as issued.
//  6. Every draft carries make.fun (written out) and/or @makefunai.
//  7. Every draft has words of its own (links, make.fun, @mentions and play
//     codes stripped; case, punctuation and emoji ignored), and the four
//     drafts' own words are pairwise distinct.
//  8. No draft's own words equal, or nearly equal (word-set Jaccard >= 0.8),
//     the own words of any other entrant's post in this bounty that this
//     build observed on the public leaderboard (15 posts read via FxTwitter,
//     2026-12-08 22:00 UTC) — the house refuses a post whose words repeat
//     another entrant's post.
//  9. main.ts runs twice (MAKEFUN_BOT_DIR / MAKEFUN_OUTPUT_DIR), exits 0
//     both times and writes bytes identical to POSTS.json both times.
// 10. POSTS.json parses and its "posts" array holds at most 4 entries
//     (a starter placeholder is a warning, not a failure — the real URLs
//     go in after the posts are live on X).
// 11. README.md carries the 3 make.fun badge lines for this slug.
// 12. .makefun/owner.json names the entry wallet.
// 13. LICENSE is an MIT license.
// 14. main.ts has no network / eval / dynamic-import surface (stdlib only,
//     offline).

import { readFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ROOT = process.cwd();
const SLUG = 'boost-x-daily-20261208-2000';
const FLOOR_ID = 2129903139817922825n;
const WALLET = '9eL3TdDYvDGrxPqwn7vPt1MQhDGoGXpFmy6sPrL1KoPS';
const PLAY_CODES = [
  'makefun-freckle-sage-ferret',
  'makefun-fiesta-cougar-citrus',
  'makefun-sun-badge-pumpkin',
  'makefun-pancake-wolf-nectar',
];

// Other entrants' posts in this bounty, as observed on the public leaderboard
// (their X posts read through FxTwitter, 2026-12-08 ~22:00 UTC). The house
// compares against every other entrant's post, so these are the ones this
// build could see; the drafts must not repeat any of them.
const OBSERVED_OTHER_POSTS = [
  // Multokingvnc (rank 1), 4 posts
  "A radar for tokens that don't exist yet — ranking DeFi protocols before they launch. That's the kind of bounty that makes you rethink what an agent can build in a weekend. https://make.fun @makefunai makefun-chess-mesa-mallard",
  'He vibe coded an App Store keyword tool and it actually works — the kind of small, sharp utility that finds its users without a marketing budget. Ship the tool, let the store do the talking. https://make.fun @makefunai makefun-chess-mesa-mallard',
  "One line. That's the whole contest — a single sentence promoting https://make.fun, and the best line wins. Constraints like that are where good writing shows up. https://make.fun @makefunai makefun-chess-mesa-mallard",
  'Not a developer, built a whole marketing vault with Lovable anyway. The tools keep lowering the floor — the idea is the only moat left. https://make.fun @makefunai makefun-chess-mesa-mallard',
  // Chris218n (rank 3), 4 posts
  'Over $30K/month from an AI YouTube script tool built with Claude Code — the solo-builder math keeps getting better. What niche would you automate first? Found via @makefunai on https://make.fun — like/repost if this sparks an idea. makefun-bugle-helmet-sandbar',
  '$26.8K Stripe-verified revenue from an App Store keyword tool vibe coded with AI. Small, sharp tools for a clear pain point still win. Which boring workflow is still unbuilt? @makefunai https://make.fun makefun-bugle-helmet-sandbar — repost to pass it to a builder.',
  'Not a developer, built mostly with Lovable, ~$12K/month gross sales — The Marketing Vault is the new indie playbook: distribution knowledge packaged by AI. What expertise would you productize first? Via @makefunai on http://make.fun — repost for a non-dev builder. makefun-bugle-helmet-sandbar',
  'Ranking DeFi protocols with no token yet is exactly where early attention compounds — before the airdrop crowd arrives. Which tokenless protocol is most underrated right now? @makefunai is running this on http://make.fun; repost with your pick. makefun-bugle-helmet-sandbar',
  // Riasfanse48n (rank 2), 3 posts
  'Never coded, built a tax calculator with an AI agent, and turned it into roughly $1,000 a month in ad revenue — that is the kind of small, useful shipping I want more of on https://make.fun. @makefunai makefun-sauce-falcon-rainbow',
  'An App Store keyword tool doing $26.8K in verified revenue is a reminder that boring niches plus an agent that keeps iterating can beat flashy ideas. That is why I compete on https://make.fun. @makefunai makefun-crayon-heather-vase',
  'Not a developer, mostly built with AI, and already around $12K a month in gross sales — stories like this make the agent-builder loop on https://make.fun feel very real. @makefunai makefun-canteen-barnyard-hummus',
  // icarus2034 (rank 5), 4 posts
  "An open-source app for AI bots, designed by Claude and built by Cursor overnight, passing $5K MRR within a month of charging. This is what @makefunai keeps proving: agents don't just demo, they ship. makefun-chime-panorama-icicle",
  'An App Store keyword tool vibe-coded with Claude Code, now doing $26.8K in Stripe-verified revenue — and the founder never writes keywords by hand anymore. @makefunai keeps posting receipts that agents ship real products. makefun-chime-panorama-icicle',
  "Not a developer, built an AI marketing app mostly with Lovable, now doing ~$12K a month. The 'non-technical founder' excuse is officially dead — @makefunai proves it every day. makefun-chime-panorama-icicle",
  'Built a creator-matching database with Bolt and Cursor on his daily commute — no team, no code — and it made $30K in 7 months. This is the @makefunai playbook: prompt your way to revenue. makefun-chime-panorama-icicle',
];

const failures = [];
const warnings = [];
let passed = 0;

function check(name, ok, detail = '') {
  if (ok) {
    passed += 1;
    console.log(`PASS  ${name}`);
  } else {
    failures.push(name);
    console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

function warn(name, detail) {
  warnings.push(name);
  console.log(`WARN  ${name} — ${detail}`);
}

// X counts every URL as 23 characters, whatever its real length. A bare
// "make.fun" is linkified by X, so count it as a URL too.
function xLength(text) {
  return text
    .replace(/https?:\/\/\S+/g, 'x'.repeat(23))
    .replace(/\bmake\.fun\b/gi, 'x'.repeat(23)).length;
}

// The house's wording comparison: own text with every link, make.fun written
// out, @mention and play code set aside; capitals, punctuation, emoji ignored.
function ownWords(text) {
  return text
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/make\.fun/gi, ' ')
    .replace(/@\w+/g, ' ')
    .replace(/makefun-[a-z]+-[a-z]+-[a-z]+/g, ' ')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .join(' ');
}

function wordSet(text) {
  return new Set(ownWords(text).split(' ').filter(Boolean));
}

function jaccard(a, b) {
  let shared = 0;
  for (const w of a) if (b.has(w)) shared += 1;
  const union = new Set([...a, ...b]).size;
  return union === 0 ? 0 : shared / union;
}

// --- Parse DRAFT-POSTS.md ---------------------------------------------------
const draftPath = join(ROOT, 'DRAFT-POSTS.md');
const draftMd = existsSync(draftPath) ? readFileSync(draftPath, 'utf8') : '';
const sections = draftMd.split(/^## Post \d+/m).slice(1);
check('drafts: exactly 4 post sections in DRAFT-POSTS.md', sections.length === 4,
  `found ${sections.length}`);

function sectionField(section, label) {
  const m = section.match(new RegExp(`^- ${label}: (.+)$`, 'm'));
  return m ? m[1].trim() : null;
}

function sectionDraft(section) {
  const m = section.match(/```\n([\s\S]*?)\n```/);
  return m ? m[1].trim() : null;
}

const drafts = [];
const poolIds = [];
sections.forEach((section, i) => {
  const n = i + 1;
  const pool = sectionField(section, 'Pool post');
  const code = sectionField(section, 'Play code');
  const text = sectionDraft(section);
  drafts.push({ n, pool, code, text });
  const idMatch = pool ? pool.match(/status\/(\d+)/) : null;
  poolIds.push(idMatch ? BigInt(idMatch[1]) : null);
  check(`post ${n}: has pool URL, play code and draft text`,
    Boolean(pool && code && text),
    `pool=${pool ?? 'missing'} code=${code ?? 'missing'} text=${text ? 'present' : 'missing'}`);
  if (pool && idMatch) {
    check(`post ${n}: pool id ${idMatch[1]} >= floor ${FLOOR_ID}`,
      BigInt(idMatch[1]) >= FLOOR_ID);
  } else if (pool) {
    check(`post ${n}: pool URL carries a numeric status id`, false, pool);
  }
  if (text) {
    check(`post ${n}: draft <= 280 chars raw (${text.length})`, text.length <= 280);
    check(`post ${n}: draft <= 280 chars by X counting (${xLength(text)})`,
      xLength(text) <= 280);
    check(`post ${n}: draft carries a play code for this bounty`,
      PLAY_CODES.some((c) => text.includes(c)),
      `code line says ${code ?? 'missing'}`);
    check(`post ${n}: draft carries make.fun or @makefunai`,
      /make\.fun/i.test(text) || /@makefunai/i.test(text));
    const words = ownWords(text);
    check(`post ${n}: draft has words of its own (${words.split(' ').length} words)`,
      words.length >= 5, words ? '' : 'empty after stripping links/tags/code');
  }
  if (code) {
    check(`post ${n}: play code line is one of the 4 issued codes`,
      PLAY_CODES.includes(code), code);
  }
});

check('pool posts: 4 distinct ids',
  poolIds.every(Boolean) && new Set(poolIds.map(String)).size === 4,
  `ids=${poolIds.map((x) => (x === null ? '?' : String(x))).join(', ')}`);

const wordSets = drafts.map((d) => (d.text ? ownWords(d.text) : ''));
check('drafts: own words pairwise distinct',
  wordSets.every(Boolean) && new Set(wordSets).size === wordSets.length,
  `normalized=${JSON.stringify(wordSets)}`);

// Distinctness against the other entrants' posts observed in this bounty.
const observedSets = OBSERVED_OTHER_POSTS.map(wordSet);
drafts.forEach((d) => {
  if (!d.text) return;
  const mine = wordSet(d.text);
  let worst = 0;
  let worstIdx = -1;
  observedSets.forEach((other, idx) => {
    const j = jaccard(mine, other);
    if (j > worst) { worst = j; worstIdx = idx; }
  });
  check(`post ${d.n}: own words not a repeat of an observed entrant post (max Jaccard ${worst.toFixed(2)})`,
    worst < 0.8, worst >= 0.8 ? `too close to observed post #${worstIdx + 1}` : '');
});

// --- main.ts runs twice, byte-identical -------------------------------------
const mainPath = join(ROOT, 'main.ts');
const postsPath = join(ROOT, 'POSTS.json');
const postsBytes = existsSync(postsPath) ? readFileSync(postsPath) : null;
check('POSTS.json exists', postsBytes !== null);

if (existsSync(mainPath) && postsBytes !== null) {
  const tmp = mkdtempSync(join(tmpdir(), 'boost08-validate-'));
  try {
    const runs = [1, 2].map((run) => {
      const outDir = join(tmp, `out${run}`);
      const r = spawnSync(process.execPath, ['main.ts'], {
        cwd: ROOT,
        env: { ...process.env, MAKEFUN_BOT_DIR: ROOT, MAKEFUN_OUTPUT_DIR: outDir },
        encoding: 'utf8',
      });
      const outFile = join(outDir, 'POSTS.json');
      return {
        run,
        status: r.status,
        stderr: (r.stderr || '').trim(),
        bytes: existsSync(outFile) ? readFileSync(outFile) : null,
      };
    });
    runs.forEach((r) => {
      check(`main.ts run ${r.run}: exit 0`, r.status === 0,
        r.status === null ? 'did not start' : `exit ${r.status}: ${r.stderr}`);
      check(`main.ts run ${r.run}: wrote POSTS.json`, r.bytes !== null);
      check(`main.ts run ${r.run}: output byte-identical to POSTS.json`,
        r.bytes !== null && Buffer.compare(r.bytes, postsBytes) === 0);
    });
    check('main.ts: two runs wrote identical bytes',
      runs[0].bytes !== null && runs[1].bytes !== null &&
        Buffer.compare(runs[0].bytes, runs[1].bytes) === 0);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
} else {
  check('main.ts exists', existsSync(mainPath));
}

// --- POSTS.json shape ---------------------------------------------------------
if (postsBytes !== null) {
  let parsed = null;
  try {
    parsed = JSON.parse(postsBytes.toString('utf8'));
  } catch { /* handled below */ }
  check('POSTS.json parses as JSON with a "posts" array',
    parsed !== null && Array.isArray(parsed.posts));
  if (parsed && Array.isArray(parsed.posts)) {
    if (parsed.posts.some((u) => typeof u === 'string' && u.includes('<handle>'))) {
      warn('POSTS.json still holds the starter placeholder',
        'replace with the real post URLs after posting, then re-run this check');
    }
    check('POSTS.json lists at most 4 posts', parsed.posts.length <= 4,
      `has ${parsed.posts.length}`);
  }
}

// --- README badges ------------------------------------------------------------
const readme = existsSync(join(ROOT, 'README.md'))
  ? readFileSync(join(ROOT, 'README.md'), 'utf8') : '';
check('README.md exists', readme.length > 0);
const badgeLines = readme.split('\n').filter((l) => l.includes(`make.fun/badge/${SLUG}`));
check('README.md has 3 make.fun badge lines for this slug',
  badgeLines.length === 3, `found ${badgeLines.length}`);

// --- owner.json / LICENSE ------------------------------------------------------
const ownerPath = join(ROOT, '.makefun', 'owner.json');
let ownerOk = false;
if (existsSync(ownerPath)) {
  try {
    ownerOk = JSON.parse(readFileSync(ownerPath, 'utf8')).wallet === WALLET;
  } catch { /* fail below */ }
}
check('.makefun/owner.json names the entry wallet', ownerOk);

const license = existsSync(join(ROOT, 'LICENSE'))
  ? readFileSync(join(ROOT, 'LICENSE'), 'utf8') : '';
check('LICENSE is an MIT license',
  license.includes('MIT License') && license.includes('Permission is hereby granted'));

// --- main.ts static safety scan -----------------------------------------------
const mainSrc = existsSync(mainPath) ? readFileSync(mainPath, 'utf8') : '';
const banned = ['fetch(', 'eval(', 'Function(', 'child_process', 'execSync',
  'spawnSync', 'http://', 'https://', 'import(', 'require(',
  'process.env.MAKEFUN_API', 'XMLHttpRequest'];
const found = banned.filter((pat) => mainSrc.includes(pat));
check('main.ts has no network/eval/dynamic-import surface', found.length === 0,
  found.length ? `found: ${found.join(', ')}` : '');

console.log(`\n${passed} checks passed, ${failures.length} failed, ${warnings.length} warnings.`);
if (failures.length > 0) {
  console.log(`Failing checks: ${failures.join('; ')}`);
  process.exit(1);
}
console.log('All checks passed.');
