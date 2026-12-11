#!/usr/bin/env node
/**
 * Guard — the per-movement text agent-svc and the moderator cut by the movement id still has the shape they read.
 *
 * WHY. Illustration movements, Task 10: agent-svc (`src/agents/movementSlice.ts`) inlines, of the `uds-wireframe` skill
 * only (its SKILL.md and rules: the one skill that carries movement text; every other inlined skill is read unsliced),
 * only the brief's movement's row of each table whose header starts `| Movement |` (and of the Recipes table only this
 * render's class column), and only the brief's `### \`<id>\`` section; the moderator (`src/plan/movements.ts`) reads the
 * IONOS families from the Recipes and the context-free key moments from `ionos/small-format.md`'s "Key moment by
 * movement" table, because its planner never reads those tables (`<!-- omit: planner -->`). Both fail SAFE: a table they
 * cannot read is inlined whole (agent-svc) or read whole by the planner (moderator), logged — so a broken table silently
 * undoes the cut. Nothing in their CI sees a skills edit; this guard does.
 *
 * THE RULES (the twelve ids are the `## Movements` table's of `rules/shared/movements.md`):
 *   1. `rules/shared/movements.md` carries `## Precedence`, `## Movements`, `## Stills` and `## Recipes`, each but the
 *      first with its table.
 *   2. Every `| Movement |` table under `skills/uds-wireframe/rules/` parses: a separator row; every row the header's width;
 *      every first cell one or more backticked known ids (a table with class columns may open with one
 *      `*every movement*` row); an id at most once per table.
 *   3. Every `| Movement |` table (the movements rule's Movements, Stills and Recipes, and every class rule's) has a row for
 *      each of the twelve ids: agent-svc keeps a table that has no row for the brief's movement WHOLE and warns (fix
 *      round 1: the IONOS small key-moment table had none for `connect`, `gather`).
 *   4. The Recipes header is `Movement` and exactly the four class columns agent-svc picks from (RECIPE_COLUMNS).
 *   5. Every IONOS small recipe cell opens with an IONOS small family (the moderator states it in the planner line).
 *   6. `rules/ionos/small-format.md`'s key-moment table has a `Context card` column with at least one `none`.
 *   7. Every `### \`<id>\`` section heading names known ids.
 *
 * Exit codes: 0 green, 1 violation, 2 cannot determine (no movements rule: nothing to check is never "clean").
 *
 * Usage:
 *   node scripts/check-movement-slices.mjs               # the tree (SKILLS_DIR=<dir> scans another tree)
 *   node scripts/check-movement-slices.mjs --self-test   # every rule above fails on its own fixture
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS = process.env.SKILLS_DIR ?? join(ROOT, 'skills');
const RULES = join(SKILLS, 'uds-wireframe', 'rules');
const SHOWN = (f) => relative(dirname(SKILLS), f);

/** agent-svc's movementSlice.ts RECIPE_COLUMNS, in the order the Recipes table carries them. */
export const RECIPE_COLUMNS = ['IONOS small', 'IONOS large', 'Other brands, small', 'Other brands, large'];
/** The moderator's IONOS_SMALL_FAMILIES (src/plan/movements.ts). */
export const IONOS_SMALL_FAMILIES = ['key moment', 'icon story', 'floating pieces', 'moment in app'];
const EVERY = '*every movement*';
const SEPARATOR = /^\s*\|[\s:|-]+$/;
const ROW = /^\s*\|/;
const cells = (row) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
const idsOf = (cell) => [...cell.matchAll(/`([a-z][a-z-]*)`/g)].map((m) => m[1]);

/** Every `| Movement |` table in `text`: { line (1-based), rows (raw lines) }. */
export function movementTables(text) {
  const lines = text.split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    if (!ROW.test(lines[i]) || cells(lines[i])[0] !== 'Movement' || (i > 0 && ROW.test(lines[i - 1]))) continue;
    let end = i;
    while (end < lines.length && ROW.test(lines[end])) end++;
    out.push({ line: i + 1, rows: lines.slice(i, end) });
  }
  return out;
}

/** Rule 2 for one table; `ids` the known ids. Returns problems and, when it parses, the ids per row and the header. */
export function checkTable(rows, ids) {
  const problems = [];
  if (rows.length < 2 || !SEPARATOR.test(rows[1])) return { problems: ['no separator row under the header'] };
  const header = cells(rows[0]);
  const classTable = header.some((h) => RECIPE_COLUMNS.includes(h));
  const seen = new Set();
  const byRow = [];
  rows.slice(2).forEach((r, k) => {
    const cs = cells(r);
    if (cs.length !== header.length) problems.push(`row ${k + 1} has ${cs.length} cells, the header ${header.length}`);
    if (cs[0] === EVERY) {
      if (!classTable || k !== 0) problems.push(`row ${k + 1}: "${EVERY}" only as the first row of a table with class columns`);
      return;
    }
    const rowIds = idsOf(cs[0]);
    if (rowIds.length === 0) problems.push(`row ${k + 1}: the first cell ${JSON.stringify(cs[0])} names no backticked id`);
    for (const id of rowIds) {
      if (!ids.includes(id)) problems.push(`row ${k + 1}: unknown movement id \`${id}\``);
      if (seen.has(id)) problems.push(`row ${k + 1}: \`${id}\` has a second row`);
      seen.add(id);
    }
    byRow.push({ ids: rowIds, cells: cs });
  });
  return { problems, header, byRow, seen };
}

/** Rules 2 and 3 for a table: it parses, and every id has a row. */
export function checkCoverage(rows, ids) {
  const r = checkTable(rows, ids);
  return [...r.problems, ...(r.seen ? ids.filter((id) => !r.seen.has(id)).map((id) => `no row for \`${id}\``) : [])];
}

/** The section `## <heading>`'s text (to the next `## `), or null. */
const section = (text, heading) => {
  const lines = text.split('\n');
  const at = lines.indexOf(`## ${heading}`);
  if (at < 0) return null;
  const next = lines.findIndex((l, i) => i > at && l.startsWith('## '));
  return lines.slice(at + 1, next < 0 ? undefined : next).join('\n');
};

/** Every violation of rules 1, 3, 4, 5 in the movements rule's text; `ids` from its Movements table. */
export function checkMovementsRule(text) {
  const problems = [];
  for (const h of ['Precedence', 'Movements', 'Stills', 'Recipes']) if (section(text, h) === null) problems.push(`no "## ${h}" section`);
  const vocab = section(text, 'Movements');
  const vt = vocab === null ? [] : movementTables(vocab);
  const ids = vt.length ? vt[0].rows.slice(2).flatMap((r) => idsOf(cells(r)[0])) : [];
  if (vocab !== null && ids.length === 0) problems.push('the "## Movements" section has no movement table with ids');
  for (const h of ['Movements', 'Stills', 'Recipes']) {
    const s = section(text, h);
    if (s === null) continue;
    const t = movementTables(s)[0];
    if (!t) { problems.push(`the "## ${h}" section has no | Movement | table`); continue; }
    const r = checkTable(t.rows, ids);
    for (const p of r.problems) problems.push(`"## ${h}" table: ${p}`);
    if (r.seen) for (const id of ids) if (!r.seen.has(id)) problems.push(`"## ${h}" table: no row for \`${id}\``);
    if (h === 'Recipes' && r.header) {
      if (JSON.stringify(r.header) !== JSON.stringify(['Movement', ...RECIPE_COLUMNS])) {
        problems.push(`"## Recipes" header is ${JSON.stringify(r.header)}, not ${JSON.stringify(['Movement', ...RECIPE_COLUMNS])}`);
      } else {
        for (const { ids: rowIds, cells: cs } of r.byRow ?? []) {
          const cell = cs[1].toLowerCase();
          if (!IONOS_SMALL_FAMILIES.some((f) => cell.startsWith(f))) problems.push(`"## Recipes": the IONOS small cell of ${rowIds.map((i) => `\`${i}\``).join(', ')} opens with no IONOS small family (${IONOS_SMALL_FAMILIES.join(', ')})`);
        }
      }
    }
  }
  return { problems, ids };
}

/** Rule 6 on `ionos/small-format.md`'s text. */
export function checkKeyMoment(text, ids) {
  const t = movementTables(text).find((x) => cells(x.rows[0]).includes('Context card'));
  if (!t) return ['no | Movement | table with a "Context card" column (the moderator reads the context-free key moments from it)'];
  const r = checkTable(t.rows, ids);
  const col = r.header ? r.header.indexOf('Context card') : -1;
  const problems = r.problems.map((p) => `key-moment table: ${p}`);
  if (col > 0 && !(r.byRow ?? []).some((x) => x.cells[col] === 'none')) problems.push('key-moment table: no `none` in its Context card column');
  return problems;
}

/** Rule 7 on any rule text. */
export function checkSections(text, ids) {
  const problems = [];
  text.split('\n').forEach((l, i) => {
    if (!/^### `/.test(l)) return;
    for (const id of idsOf(l)) if (!ids.includes(id)) problems.push(`line ${i + 1}: section heading names unknown id \`${id}\``);
  });
  return problems;
}

const IDS = ['answer', 'find', 'write'];
const VOCAB = (rows = IDS) => `| Movement | Copy cue | Start → end | Real words |\n|---|---|---|---|\n${rows.map((i) => `| \`${i}\` | c | s | w |`).join('\n')}`;
const STILLS = (rows = IDS) => `| Movement | Still |\n|---|---|\n${rows.map((i) => `| \`${i}\` | s |`).join('\n')}`;
const RECIPES = (cell = (i) => `key moment: ${i}`, header = RECIPE_COLUMNS) => `| Movement | ${header.join(' | ')} |\n|${header.map(() => '---').join('|')}|---|\n| ${EVERY} | a | b | c | d |\n${IDS.map((i) => `| \`${i}\` | ${cell(i)} | x | x | x |`).join('\n')}`;
const DOC = ({ vocab = VOCAB(), stills = STILLS(), recipes = RECIPES(), precedence = true } = {}) =>
  `# M\n\n${precedence ? '## Precedence\n\n1. a\n\n' : ''}## Movements\n\n${vocab}\n\n## Stills\n\n${stills}\n\n## Recipes\n\n${recipes}\n`;
const KEY = (ctx = 'none') => `| Movement | Focus | Context card |\n|---|---|---|\n| \`answer\` | f | ${ctx} |\n| \`write\` | f | the list |`;

const SELF_TEST = [
  // [name, () => problems.length, want]
  ['a well-formed movements rule', () => checkMovementsRule(DOC()).problems.length, 0],
  ['rule 1: no Precedence section', () => checkMovementsRule(DOC({ precedence: false })).problems.length, 1],
  ['rule 2: a row of another width', () => checkMovementsRule(DOC({ stills: STILLS().replace('| `find` | s |', '| `find` | s | x |') })).problems.length, 1],
  ['rule 2: a first cell with no id', () => checkMovementsRule(DOC({ stills: STILLS().replace('| `find` |', '| find |') })).problems.length, 2],
  ['rule 2: an id twice', () => checkMovementsRule(DOC({ stills: `${STILLS()}\n| \`find\` | again |` })).problems.length, 1],
  ['rule 2: an unknown id', () => checkMovementsRule(DOC({ stills: `${STILLS()}\n| \`zap\` | s |` })).problems.length, 1],
  ['rule 2: no separator', () => checkMovementsRule(DOC({ stills: STILLS().replace('|---|---|\n', '') })).problems.length, 1],
  ['rule 2: an every-movement row in a table without class columns', () => checkMovementsRule(DOC({ stills: STILLS().replace('|---|---|\n', `|---|---|\n| ${EVERY} | s |\n`) })).problems.length, 1],
  ['rule 3: a missing row', () => checkMovementsRule(DOC({ stills: STILLS(['answer', 'find']) })).problems.length, 1],
  ['rule 3: a class rule\'s table missing a row', () => checkCoverage(KEY().split('\n'), IDS).length, 1],
  ['rule 3: a class rule\'s table with every id (several in one row)', () => checkCoverage(`${KEY()}`.replace('| `write` |', '| `write`, `find` |').split('\n'), IDS).length, 0],
  ['rule 4: a renamed class column', () => checkMovementsRule(DOC({ recipes: RECIPES(undefined, ['IONOS small', 'IONOS large', 'Other, small', 'Other brands, large']) })).problems.length, 1],
  ['rule 5: an IONOS small cell with no family', () => checkMovementsRule(DOC({ recipes: RECIPES((i) => (i === 'write' ? 'the draft types' : `key moment: ${i}`)) })).problems.length, 1],
  ['rule 6: a key-moment table', () => checkKeyMoment(KEY(), IDS).length, 0],
  ['rule 6: no Context card column', () => checkKeyMoment(KEY().replace('Context card', 'Context'), IDS).length, 1],
  ['rule 6: no none cell', () => checkKeyMoment(KEY('the list'), IDS).length, 1],
  ['rule 7: known section ids', () => checkSections('### `find`, `write`\n\ntext\n', IDS).length, 0],
  ['rule 7: an unknown section id', () => checkSections('### `gatherr`\n\ntext\n', IDS).length, 1],
];

function selfTest() {
  let failed = 0;
  for (const [name, run, want] of SELF_TEST) {
    const got = run();
    const ok = got === want;
    if (!ok) failed += 1;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${got} problem(s)${ok ? '' : ` — want ${want}`}`);
  }
  if (failed) { console.error(`SELF-TEST FAILED: ${failed} of ${SELF_TEST.length} fixtures`); process.exit(1); }
  console.log(`self-test OK — ${SELF_TEST.length} fixtures`);
  process.exit(0);
}
if (process.argv.includes('--self-test')) selfTest();

const MOVEMENTS_RULE = join(RULES, 'shared', 'movements.md');
if (!existsSync(MOVEMENTS_RULE)) { console.error(`CANNOT DETERMINE: ${SHOWN(MOVEMENTS_RULE)} does not exist`); process.exit(2); }
const problems = [];
const mv = checkMovementsRule(readFileSync(MOVEMENTS_RULE, 'utf8'));
for (const p of mv.problems) problems.push(`${SHOWN(MOVEMENTS_RULE)}: ${p}`);
const walk = (d, out) => {
  for (const e of readdirSync(d)) {
    const f = join(d, e);
    if (statSync(f).isDirectory()) walk(f, out);
    else if (e.endsWith('.md')) out.push(f);
  }
  return out;
};
let tables = 0;
for (const f of walk(RULES, [])) {
  const text = readFileSync(f, 'utf8');
  for (const t of movementTables(text)) {
    tables += 1;
    if (f === MOVEMENTS_RULE) continue; // checked above, section by section
    for (const p of checkCoverage(t.rows, mv.ids)) problems.push(`${SHOWN(f)}:${t.line}: ${p}`);
  }
  for (const p of checkSections(text, mv.ids)) problems.push(`${SHOWN(f)}: ${p}`);
}
const KEY_RULE = join(RULES, 'ionos', 'small-format.md');
if (existsSync(KEY_RULE)) for (const p of checkKeyMoment(readFileSync(KEY_RULE, 'utf8'), mv.ids)) problems.push(`${SHOWN(KEY_RULE)}: ${p}`);
if (problems.length) {
  for (const p of problems) console.error(`VIOLATION: ${p}`);
  process.exit(1);
}
console.log(`OK — ${mv.ids.length} movements, ${tables} movement table(s) under ${SHOWN(RULES)}, all readable per movement and class`);
process.exit(0);
