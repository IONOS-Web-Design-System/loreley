#!/usr/bin/env node
/**
 * Guard — the IONOS large frame-choice rule `skills/uds-wireframe/rules/ionos/frame-choice.md` keeps its scope, its
 * size, its order and its template names.
 *
 * WHY. 2026-12-17 (UDS-286): IONOS large low-fidelity illustrations draw the pre-12-07 product frame again, and this rule
 * picks the frame's template: `ContainerShell` for a customer's website, hosting and the other non-AI products,
 * `AppWindow` for an AI-related product or a dashboard view (the user's ruling). The file's presence is the switch for
 * agent-svc's and the moderator's IONOS large lines (they yield to it), and agent-svc inlines it by its frontmatter alone.
 *
 * THE RULES:
 *   1. The frontmatter is exactly `small: false`, `styles: [plain]`, `stage: false`, `requires: [templates]` (ledger R1:
 *      IONOS large plain renders; ruling R19 i, 2026-12-18: never an opaque-embed hybrid, which keeps floating cards over
 *      its photo as prod does; never a small canvas, a stage leg, a composite or a workspace without the templates). A
 *      missing key widens the scope, and agent-svc's `ruleScope` ignores a key it does not know (fails OPEN), so no other
 *      line either.
 *   2. At most 6,500 characters, examples included (the plan's 6,000 budget, raised by ruling R12).
 *   3. Every template it names exists in `skills/uds-ui-core/templates/product-pop-out/ionos/`: a backticked PascalCase
 *      name in the prose, a JSX tag in a ```tsx example (comments aside) and a `./uds/ionos/<Name>` path are each a file
 *      there or a name one of its modules exports. `Kit*` and remotion's `AbsoluteFill` / `Img` are not templates.
 *   4. It never names `MomentLayout` (kept for stored runs only; the services gate that path on the removed
 *      large-format.md).
 *   5. The four frame-choice cases keep their key phrases, "customer's website", "AI-related", "dashboard" and
 *      "Hosting", and the user's order: the customer's website before AI-related before Hosting (the first match wins,
 *      so an AI website builder gets the shell).
 *
 * Exit codes: 0 green, 1 violation, 2 cannot determine (no rule or no template folder: "read nothing" is never "clean").
 *
 * Usage:
 *   node scripts/check-frame-choice.mjs               # the tree (SKILLS_DIR=<dir> checks another tree)
 *   node scripts/check-frame-choice.mjs --self-test   # every rule above fails on its own fixture
 *   node scripts/check-frame-choice.mjs --verbose     # also prints the rule's size
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS = process.env.SKILLS_DIR ?? join(ROOT, 'skills');
const RULE = join(SKILLS, 'uds-wireframe', 'rules', 'ionos', 'frame-choice.md');
const TEMPLATES = join(SKILLS, 'uds-ui-core', 'templates', 'product-pop-out', 'ionos');
const SHOWN = (f) => relative(dirname(SKILLS), f);
const VERBOSE = process.argv.includes('--verbose');

export const FRONTMATTER = ['small: false', 'styles: [plain]', 'stage: false', 'requires: [templates]'];
/** The plan's 6,000 budget, raised to 6,500 by ruling R12 (fix round 1: per-shape geometry, template precedence). */
export const MAX_CHARS = 6500;
export const PHRASES = ["customer's website", 'AI-related', 'dashboard', 'Hosting'];

/** Names that are not templates: the kit's components and the remotion primitives an example may use. */
const NOT_TEMPLATES = /^(?:Kit[A-Z]\w*|AbsoluteFill|Img)$/;
const PASCAL = '[A-Z][a-z0-9]+(?:[A-Z][a-z0-9]*)*';
const FENCE = /```tsx\n([\s\S]*?)```/g;

/** The frontmatter's lines (between the opening `---` and the next), or null when the text opens without one. */
function frontmatter(text) {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(text);
  return m ? m[1].split('\n') : null;
}

/** Every violation in the rule's `text`; `known` the template folder's file and export names. */
export function checkRule(text, known) {
  const problems = [];
  // 1. the scope, exactly: one line per key, as given, and no other key
  const lines = frontmatter(text) ?? [];
  const keyOf = (l) => l.split(':')[0].trim();
  for (const want of FRONTMATTER) {
    const got = lines.filter((l) => keyOf(l) === keyOf(want));
    if (got.length === 0) problems.push(`frontmatter: \`${want}\` is missing`);
    else if (got.length > 1 || got[0].trim() !== want) problems.push(`frontmatter: \`${got.join('`, `')}\`, not exactly \`${want}\``);
  }
  for (const l of lines) {
    if (l.trim() !== '' && !FRONTMATTER.some((w) => keyOf(w) === keyOf(l))) problems.push(`frontmatter: \`${l}\` is a key the rule must not carry`);
  }
  // 2. the size, examples included
  const size = [...text].length;
  if (size > MAX_CHARS) problems.push(`${size} characters, over the ${MAX_CHARS} cap`);
  // 3. the templates it names
  const body = text.replace(/^---\n[\s\S]*?\n---\n/, '');
  const prose = body.replace(FENCE, '');
  const names = new Set();
  for (const m of prose.matchAll(new RegExp(`\`<?(${PASCAL})\\b[^\`]*\``, 'g'))) names.add(m[1]);
  for (const [, code] of body.matchAll(FENCE)) {
    const bare = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    for (const m of bare.matchAll(new RegExp(`<(${PASCAL})[\\s/>.]`, 'g'))) names.add(m[1]);
  }
  for (const m of body.matchAll(/\.\/uds\/ionos\/([A-Za-z]\w*)/g)) names.add(m[1]);
  for (const n of names) {
    if (!NOT_TEMPLATES.test(n) && !known.has(n)) problems.push(`\`${n}\` is not a template in product-pop-out/ionos/ (no such file or export)`);
  }
  // 4. the stored-runs-only layout
  if (body.includes('MomentLayout')) problems.push('names `MomentLayout` (kept for stored runs only, never a rule\'s)');
  // 5. the four cases' key phrases, in the user's order
  const at = PHRASES.map((p) => body.indexOf(p));
  PHRASES.forEach((p, i) => { if (at[i] < 0) problems.push(`the frame-choice phrase "${p}" is missing`); });
  const [site, ai, , hosting] = at;
  if (site >= 0 && ai >= 0 && hosting >= 0 && !(site < ai && ai < hosting)) {
    problems.push(`the frame-choice order is not "${PHRASES[0]}" → "${PHRASES[1]}" → "${PHRASES[3]}" (the first match wins)`);
  }
  return problems;
}

/** The template folder's names: each module's file name and every name it exports. */
export function templateNames(dir) {
  const known = new Set();
  for (const f of readdirSync(dir)) {
    const m = /^(\w+)\.tsx?$/.exec(f);
    if (!m) continue;
    known.add(m[1]);
    for (const e of readFileSync(join(dir, f), 'utf8').matchAll(/^export (?:function|const|type|interface|class) (\w+)/gm)) known.add(e[1]);
  }
  return known;
}

const KNOWN = new Set(['ContainerShell', 'AppWindow', 'DeviceApp', 'SiteHero', 'MomentLayout', 'siteLayouts']);
const FM = (lines = FRONTMATTER) => `---\n${lines.join('\n')}\n---\n`;
const BODY = [
  '# Frame choice',
  '',
  '1. Small canvas: not this rule.',
  "2. The frame shows a customer's website → `ContainerShell`, the site from `./uds/ionos/siteLayouts`.",
  '3. An AI-related product, or a dashboard view → `AppWindow`.',
  '4. Hosting or any other non-AI product → `ContainerShell`. Content: `KitText`.',
  '',
  '```tsx',
  "// ContainerShell: './uds/ionos/ContainerShell'",
  '<AbsoluteFill>',
  '  <ContainerShell width={900} height={560} areas={[<SiteHero name="a" headline="b" />]} />',
  '</AbsoluteFill>',
  '```',
  '',
].join('\n');
const GOOD = FM() + BODY;
const fm = (from, to) => FM(FRONTMATTER.map((l) => (l === from ? to : l)).filter((l) => l !== null));
const pad = (n) => `${GOOD}${'x'.repeat(n - [...GOOD].length)}`;

const SELF_TEST = [
  // [name, text, problems]
  ['a well-formed rule', GOOD, 0],
  ['exactly at the size cap (R12: 6,500)', pad(6500), 0],
  ['rule 1: `small: false` missing', fm('small: false', null) + BODY, 1],
  ['rule 1: `small: true`', fm('small: false', 'small: true') + BODY, 1],
  ['rule 1: `styles` missing', fm('styles: [plain]', null) + BODY, 1],
  ['rule 1: `styles: [plain, opaque-embed]` (R19 i: a photo hybrid)', fm('styles: [plain]', 'styles: [plain, opaque-embed]') + BODY, 1],
  ['rule 1: `stage: false` missing', fm('stage: false', null) + BODY, 1],
  ['rule 1: `stage: true`', fm('stage: false', 'stage: true') + BODY, 1],
  ['rule 1: `requires` missing', fm('requires: [templates]', null) + BODY, 1],
  ['rule 1: `requires: [templates, figma]`', fm('requires: [templates]', 'requires: [templates, figma]') + BODY, 1],
  ['rule 1: an extra key', FM([...FRONTMATTER, 'motion: [animation]']) + BODY, 1],
  ['rule 1: no frontmatter at all', BODY, 4],
  ['rule 2: one character over the cap', pad(6501), 1],
  ['rule 3: an unknown template in the prose', GOOD.replace('→ `AppWindow`.', '→ `AppFrame`.'), 1],
  ['rule 3: an unknown JSX tag in an example', GOOD.replace('<ContainerShell width', '<ContainerShel width'), 1],
  ['rule 3: an unknown context provider in an example', GOOD.replace('<AbsoluteFill>\n', '<AbsoluteFill>\n<Inset.Provider value={12}>\n'), 1],
  ['rule 3: an unknown ./uds/ionos/ path', GOOD.replace('./uds/ionos/siteLayouts', './uds/ionos/siteLayout'), 1],
  ['rule 3: Kit* and remotion names are not templates', GOOD.replace('`KitText`', '`KitText`, `KitButton`, `AbsoluteFill`, `Img`'), 0],
  ['rule 4: MomentLayout named', GOOD.replace('Content: `KitText`.', 'Never `MomentLayout`.'), 1],
  ['rule 5: "customer\'s website" missing', GOOD.replace("customer's website", 'site'), 1],
  ['rule 5: "AI-related" missing', GOOD.replace('AI-related', 'AI'), 1],
  ['rule 5: "dashboard" missing', GOOD.replace('dashboard', 'data'), 1],
  ['rule 5: "Hosting" missing', GOOD.replace('Hosting', 'Mail'), 1],
  ['rule 5: AI-related before the customer\'s website', GOOD
    .replace("2. The frame shows a customer's website", '2. An AI-related product')
    .replace('3. An AI-related product, or a dashboard view', "3. The frame shows a customer's website, or a dashboard view"), 1],
];

function selfTest() {
  let failed = 0;
  for (const [name, text, want] of SELF_TEST) {
    const problems = checkRule(text, KNOWN);
    const ok = problems.length === want;
    if (!ok) failed += 1;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${problems.length} problem(s)${ok ? '' : ` — want ${want}`}` +
      `${problems.length ? `\n       ${problems.join('\n       ')}` : ''}`);
  }
  if (failed) { console.error(`SELF-TEST FAILED: ${failed} of ${SELF_TEST.length} fixtures`); process.exit(1); }
  console.log(`self-test OK — ${SELF_TEST.length} fixtures`);
  process.exit(0);
}
if (process.argv.includes('--self-test')) selfTest();

if (!existsSync(RULE)) { console.error(`CANNOT DETERMINE: ${SHOWN(RULE)} does not exist`); process.exit(2); }
if (!existsSync(TEMPLATES)) { console.error(`CANNOT DETERMINE: ${SHOWN(TEMPLATES)} does not exist`); process.exit(2); }
const known = templateNames(TEMPLATES);
if (known.size === 0) { console.error(`CANNOT DETERMINE: no template module in ${SHOWN(TEMPLATES)}`); process.exit(2); }
const text = readFileSync(RULE, 'utf8');
const problems = checkRule(text, known);
if (VERBOSE) console.log(`${SHOWN(RULE)}: ${[...text].length} characters (cap ${MAX_CHARS})`);
if (problems.length) {
  for (const p of problems) console.error(`VIOLATION: ${SHOWN(RULE)}: ${p}`);
  process.exit(1);
}
console.log(`OK — ${SHOWN(RULE)}: scope, size (${[...text].length} ≤ ${MAX_CHARS}), templates and frame-choice order`);
process.exit(0);
