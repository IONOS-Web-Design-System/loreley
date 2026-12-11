#!/usr/bin/env node
/**
 * Guard — every `<!-- codegen:omit -->` … `<!-- /codegen:omit -->` and `<!-- omit: <targets> -->` … `<!-- /omit -->` block
 * in the skills is well formed.
 *
 * WHY. Codegen context diet phase A: the skills hide text from agent-svc's one-shot codegen prompt by wrapping it in
 * these two markers (agent-svc `src/agents/codegenOmit.ts` strips each block at load time; image-svc's craft loader and
 * the moderator's planner loader drop only the two marker LINES and read what they wrap). agent-svc's matcher ignores
 * markdown: a marker inside a code fence or a code span still counts, and a malformed block (an opener without its
 * closer, a second opener before the closer, a stray closer) FAILS OPEN — agent-svc keeps the whole file and only logs
 * a warning, so the hidden text silently reappears in every prompt. The other two readers drop only a marker that is
 * a line of its own. Nothing in agent-svc's CI sees a skills edit, so this guard is where a bad marker is caught.
 *
 *
 * Illustration movements, Task 10: `<!-- omit: <targets> -->` … `<!-- /omit -->` blocks say WHICH reader skips the text
 * (targets, comma-separated, from TARGETS): `planner` — the moderator's planner drops the block (codegen-only text);
 * `hybrid` — agent-svc drops it for a render that can carry no movement (an embed style, a composite, a bare interface,
 * a reconstruction, a stage layer); `with-movement` — agent-svc drops it when the brief names a movement (how to pick
 * one). A reader drops only the two marker lines of a block none of its targets applies to. agent-svc
 * (`src/agents/movementSlice.ts`) and the moderator (`src/plan/skills.ts` `applyPlannerOmit`) both keep a malformed file
 * WHOLE (fail safe, logged) — so here too a bad marker silently undoes the cut. image-svc never reads a file that
 * carries one (they live under `skills/uds-wireframe/` only; rule 5).
 *
 * THE RULES, per `*.md` file under `skills/` (node_modules skipped):
 *   1. A marker is a line of its own, spelled exactly `<!-- codegen:omit -->` or `<!-- /codegen:omit -->` (surrounding
 *      whitespace allowed). A marker inside a line of prose, or inside a code span, is a violation: agent-svc would
 *      still match it, and the other readers would not drop it.
 *   2. Never inside a fenced code block (``` or ~~~): agent-svc would hide part of the example.
 *   3. Balanced and never nested: every opener is closed before the next opener, and no closer comes without one. This
 *      holds across both kinds: no block of either kind opens inside a block of either kind.
 *   4. An `omit:` opener names only known targets, each once, spelled `<!-- omit: a, b -->`.
 *   5. `omit:` markers only under `skills/uds-wireframe/` (the files agent-svc and the moderator read and image-svc never
 *      does: an image-svc prompt would carry the marker lines).
 *
 * Exit codes: 0 green, 1 violation, 2 cannot determine (no `*.md` read — "read nothing" is never "clean").
 *
 * Usage:
 *   node scripts/check-codegen-omit.mjs               # the tree (SKILLS_DIR=<dir> scans another tree)
 *   node scripts/check-codegen-omit.mjs --self-test   # every rule above fails on its own fixture
 *   node scripts/check-codegen-omit.mjs --verbose
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS = process.env.SKILLS_DIR ?? join(ROOT, 'skills');
/** Paths are reported from the skills folder's parent, so a SKILLS_DIR tree reads like the repo's own. */
const SHOWN = (f) => relative(dirname(SKILLS), f);
const VERBOSE = process.argv.includes('--verbose');

/** What agent-svc's codegenOmit.ts matches (whitespace allowed inside the comment), and the `omit:` markers
 *  (movementSlice.ts, the moderator's skills.ts): `kind` is `codegen` or `omit`, `spec` an omit opener's targets. */
const ANY_MARKER = /<!--\s*(\/?)(?:(codegen:omit)|omit\b([^>]*?))\s*-->/g;
const OPENER = '<!-- codegen:omit -->';
const CLOSER = '<!-- /codegen:omit -->';
const OMIT_CLOSER = '<!-- /omit -->';
export const TARGETS = ['planner', 'hybrid', 'with-movement'];
const FENCE = /^[ \t]{0,3}(`{3,}|~{3,})(.*)$/;

/** The canonical `omit:` opener for `spec` (the text after `omit`), or null when a target is unknown or repeated. */
function omitOpener(spec) {
  const m = /^:\s*([a-z-]+(?:\s*,\s*[a-z-]+)*)\s*$/.exec(spec);
  if (!m) return null;
  const targets = m[1].split(',').map((s) => s.trim());
  if (targets.some((s) => !TARGETS.includes(s)) || new Set(targets).size !== targets.length) return null;
  return `<!-- omit: ${targets.join(', ')} -->`;
}

/** Every violation in one file's text, as `line N: …`; `pairs` counts the well-formed blocks. `omitAllowed` false: an
 *  `omit:` marker is a violation (rule 5). */
export function scan(text, omitAllowed = true) {
  const problems = [];
  let pairs = 0;
  let open = null; // the unclosed opener ({ at: line, kind }), null when none
  let balanceBroken = false; // agent-svc gives up on the file at the first break; so does this count
  let fence = null; // the opening fence run while inside a fenced code block
  const lines = text.split(/\r?\n/);
  lines.forEach((line, i) => {
    const n = i + 1;
    const f = FENCE.exec(line);
    const inFence = fence !== null;
    if (inFence) {
      if (f && f[1][0] === fence[0] && f[1].length >= fence.length && f[2].trim() === '') fence = null;
    } else if (f) {
      fence = f[1];
    }
    for (const m of line.matchAll(ANY_MARKER)) {
      const closer = m[1] === '/';
      const kind = m[2] ? 'codegen' : 'omit';
      const name = kind === 'codegen' ? 'codegen:omit' : 'omit';
      const aName = kind === 'codegen' ? 'a codegen:omit' : 'an omit';
      const before = line.slice(0, m.index);
      let canonical;
      if (kind === 'codegen') canonical = closer ? CLOSER : OPENER;
      else if (closer) canonical = m[3].trim() === '' ? OMIT_CLOSER : null;
      else canonical = omitOpener(m[3]);
      if (kind === 'omit' && !omitAllowed) problems.push(`line ${n}: an omit marker outside skills/uds-wireframe/ (image-svc would read its marker lines)`);
      if (inFence) problems.push(`line ${n}: ${aName} marker inside a fenced code block`);
      else if ((before.match(/`/g) ?? []).length % 2 === 1) problems.push(`line ${n}: ${aName} marker inside a code span`);
      else if (canonical === null) problems.push(`line ${n}: an omit marker with an unknown or repeated target (known: ${TARGETS.join(', ')}), or a closer that is not \`${OMIT_CLOSER}\``);
      else if (line.trim() !== canonical) problems.push(`line ${n}: ${aName} marker must be a line of its own, spelled exactly \`${canonical}\``);
      if (balanceBroken) continue;
      if (!closer) {
        if (open) { problems.push(`line ${n}: ${aName} opener nested inside the ${open.kind === 'codegen' ? 'codegen:omit' : 'omit'} block opened at line ${open.at}`); balanceBroken = true; }
        else open = { at: n, kind };
      } else if (!open || open.kind !== kind) {
        problems.push(`line ${n}: ${aName} closer without its opener`); balanceBroken = true;
      } else {
        pairs += 1;
        open = null;
      }
    }
  });
  if (!balanceBroken && open) problems.push(`line ${open.at}: ${open.kind === 'codegen' ? 'a codegen:omit' : 'an omit'} opener never closed (agent-svc would keep the whole file)`);
  return { problems, pairs: balanceBroken ? 0 : pairs };
}

const SELF_TEST = [
  // [name, text, problems, pairs] — `pairs` counts the blocks agent-svc would strip (every marker counts for balance,
  // as it does there, wherever it stands); one problem per misplaced marker, plus one for a broken balance.
  ['a well-formed block', `a\n${OPENER}\nhidden\n${CLOSER}\nb\n`, 0, 1],
  ['two blocks, the marker with surrounding whitespace', `  ${OPENER}\nx\n${CLOSER}  \n\n${OPENER}\ny\n${CLOSER}`, 0, 2],
  ['a fence inside a block is content', `${OPENER}\n\`\`\`tsx\nconst a = 1;\n\`\`\`\n${CLOSER}\n`, 0, 1],
  ['unterminated', `${OPENER}\nhidden to the end of the file\n`, 1, 0],
  ['nested', `${OPENER}\na\n${OPENER}\nb\n${CLOSER}\n${CLOSER}\n`, 1, 0],
  ['a stray closer', `a\n${CLOSER}\n`, 1, 0],
  ['a marker inside a line of prose', `Some prose ${OPENER} more prose\n${CLOSER}\n`, 1, 1],
  ['a marker in a code span (and so unterminated)', `Write \`${OPENER}\` to hide a section.\n`, 2, 0],
  ['code spans alone on their lines', `\`${OPENER}\`\nhidden\n\`${CLOSER}\`\n`, 2, 1],
  ['markers in a fenced code block', `\`\`\`md\n${OPENER}\nhidden\n${CLOSER}\n\`\`\`\n`, 2, 1],
  ['a marker in a ~~~ fence (and so unterminated)', `~~~\n${OPENER}\n~~~\n`, 2, 0],
  ['non-canonical spellings', `<!--codegen:omit-->\nhidden\n<!-- /codegen:omit  -->\n`, 2, 1],
  // Task 10: the `omit:` blocks (rules 1-4 for them, and rule 3 across both kinds)
  ['an omit block, two targets', `a\n<!-- omit: planner, hybrid -->\nhidden\n<!-- /omit -->\nb\n<!-- omit: with-movement -->\nx\n<!-- /omit -->\n`, 0, 2],
  ['an omit block beside a codegen:omit block', `${OPENER}\nx\n${CLOSER}\n<!-- omit: planner -->\ny\n<!-- /omit -->\n`, 0, 2],
  ['an unknown omit target', `<!-- omit: codegen -->\nx\n<!-- /omit -->\n`, 1, 1],
  ['a repeated omit target', `<!-- omit: planner, planner -->\nx\n<!-- /omit -->\n`, 1, 1],
  ['an omit opener with no target', `<!-- omit -->\nx\n<!-- /omit -->\n`, 1, 1],
  ['a non-canonical omit spelling', `<!--omit:planner,hybrid-->\nx\n<!-- /omit -->\n`, 1, 1],
  ['an omit opener never closed', `<!-- omit: hybrid -->\nhidden to the end\n`, 1, 0],
  ['an omit closer without its opener', `a\n<!-- /omit -->\n`, 1, 0],
  ['an omit block inside a codegen:omit block', `${OPENER}\n<!-- omit: planner -->\nx\n<!-- /omit -->\n${CLOSER}\n`, 1, 0],
  ['a codegen:omit block inside an omit block', `<!-- omit: planner -->\n${OPENER}\nx\n${CLOSER}\n<!-- /omit -->\n`, 1, 0],
  ['a codegen:omit closer closing an omit block', `<!-- omit: planner -->\nx\n${CLOSER}\n`, 1, 0],
  ['an omit marker in a code span (and so unterminated)', `Write \`<!-- omit: planner -->\` to hide it.\n`, 2, 0],
  ['an omit marker inside prose', `text <!-- omit: hybrid --> more\n<!-- /omit -->\n`, 1, 1],
  ['omit markers in a fenced code block', `\`\`\`md\n<!-- omit: planner -->\nx\n<!-- /omit -->\n\`\`\`\n`, 2, 1],
];
/** Rule 5's fixture: an `omit:` block in a file outside `skills/uds-wireframe/`. */
const SELF_TEST_OUTSIDE = ['an omit block outside skills/uds-wireframe/', `<!-- omit: planner -->\nx\n<!-- /omit -->\n`, 2, 1];

function selfTest() {
  let failed = 0;
  for (const [name, text, wantProblems, wantPairs, outside] of [...SELF_TEST, [...SELF_TEST_OUTSIDE, true]]) {
    const { problems, pairs } = scan(text, !outside);
    const ok = problems.length === wantProblems && pairs === wantPairs;
    if (!ok) failed += 1;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${problems.length} problem(s), ${pairs} pair(s)` +
      `${ok ? '' : ` — want ${wantProblems} problem(s), ${wantPairs} pair(s)`}${problems.length ? `\n       ${problems.join('\n       ')}` : ''}`);
  }
  if (failed) { console.error(`SELF-TEST FAILED: ${failed} of ${SELF_TEST.length + 1} fixtures`); process.exit(1); }
  console.log(`self-test OK — ${SELF_TEST.length + 1} fixtures`);
  process.exit(0);
}

function walk(dir, out) {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry.startsWith('.')) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (entry.endsWith('.md')) out.push(full);
  }
  return out;
}

if (process.argv.includes('--self-test')) selfTest();

if (!existsSync(SKILLS)) { console.error(`CANNOT DETERMINE: ${SKILLS} does not exist`); process.exit(2); }
const files = walk(SKILLS, []);
if (files.length === 0) { console.error(`CANNOT DETERMINE: no *.md under ${SKILLS}`); process.exit(2); }
const problems = [];
let pairs = 0;
const WIREFRAME = join(SKILLS, 'uds-wireframe');
for (const f of files) {
  const r = scan(readFileSync(f, 'utf8'), f.startsWith(WIREFRAME + sep));
  pairs += r.pairs;
  for (const p of r.problems) problems.push(`${SHOWN(f)}: ${p}`);
  if (VERBOSE && r.pairs) console.log(`${SHOWN(f)}: ${r.pairs} block(s)`);
}
if (problems.length) {
  for (const p of problems) console.error(`VIOLATION: ${p}`);
  process.exit(1);
}
console.log(`OK — ${files.length} files under ${SHOWN(SKILLS)}, ${pairs} codegen:omit / omit block(s), all well formed`);
process.exit(0);
