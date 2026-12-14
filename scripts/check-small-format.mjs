#!/usr/bin/env node
/**
 * Guard — small canvases (both sides ≤ 512px) have ONE shared grammar: the highlight moment.
 * IONOS alone replaces it with its own rule at the same relative path (see (c)).
 *
 * The rule lives in `skills/uds-wireframe/rules/shared/small-format.md` and is inlined verbatim
 * into two prompts: the moderator planner (which writes the brief) and agent-svc codegen (which
 * writes the composition). It replaced two per-brand rules that each taught two layouts — a
 * product frame cropped at the canvas edge, and a disc-motif "story" — and both of those
 * survived for weeks in prose that nothing deleted. This guard keeps them dead:
 *
 *   (a) the shared rule exists, opens with the `small: true` scope (agent-svc's `ruleScope`
 *       key — any other frontmatter fails OPEN and inlines it on every canvas), stays under
 *       14,900 characters (the prompt budget, ruling F4: the measured size + ~150; each deleted
 *       brand file was 13.7–14.3k), and carries NO hex. Fallback hex lives in agent-svc keyed by
 *       the render brand; a hex in a shared rule reaches every brand's prompt, and a negated
 *       literal gets copied.
 *   (b) it names the opening typed "Highlight moment (story|interaction|state):" sentence (verbatim, so the moderator line
 *       that copies it cannot drift unseen), the runtime token roles, the four state-layout
 *       slot texts plus the hybrid badge slot, the product-icon-for-claim and verbatim-label
 *       sentences (a size squeeze must not cut them unseen), and the layout-test line verbatim
 *       on a line of its own (the moderator and agent-svc lines paraphrase it, so it must not
 *       drift unseen either). When `rules/ionos/small-format.md` is present, it carries the IONOS
 *       planner sentence and the IONOS layout test verbatim, each on a line of its own, word for
 *       word as the Phase 2 global constraints give them (the moderator's planner line copies the
 *       sentence and its drift test reads this file only when the moderator's skills head has it).
 *   (c) no per-brand small-format file survives except the two IONOS same-path replacements,
 *       `rules/ionos/small-format.md` and `rules/ionos/small-format-motion.md`. Since Phase 2 a
 *       brand file REPLACES the shared file at the same relative path when it matches the render
 *       (agent-svc `appendInlinedRules`; the moderator planner loads the brand file first), so
 *       these two are legitimate. Each may be absent; when present its frontmatter must carry
 *       `small: true` (the shared file's scope; without it the IONOS rule would reach larger
 *       canvases too). Every other `small-format*.md` outside `shared/` (e.g.
 *       `strato/small-format.md`, the retired two-layout brand rules) stays forbidden.
 *   (d) no file under `skills/` still teaches the retired layouts or their pattern names.
 *       Matched with any whitespace between words, so a phrase split across a line wrap is
 *       still found. node_modules is skipped (vendored, never inlined). The wireframe rules that
 *       teach a product frame (the demonstration frame, the floating highlight card, the
 *       constrained-viewport crops with their square override, the connector-line pattern and
 *       the IONOS feature pop-out) open with `small: false`, so agent-svc never inlines them on a
 *       small canvas, and the square override lives nowhere that a small canvas can read.
 *   (e) all four hybrid embed rules (ui-core) that can reach a small canvas carry the sentence
 *       that makes the generated photo the central object of the highlight moment there.
 *   (f) the motion rule `shared/small-format-motion.md` exists and opens with exactly the
 *       `small: true` + `motion: [animation]` + `styles: [plain, opaque-embed]` scope (agent-svc
 *       ANDs the keys: animated small canvases drawn as a highlight moment only — never a
 *       composite, a device screen or a Figma reconstruction, which keep their own rules), stays
 *       at or under 8,500 characters with no hex, carries its headings,
 *       the type-test line verbatim on a line of its own (the same line `small-format.md` gives
 *       the planner, so codegen can infer a type the brief does not name), the snap curve, the
 *       five morph moves, five background devices and four state layouts (each as a bold
 *       defined term), "icon story", the four one-moment hierarchy sentences and "one blurred
 *       glow". Phrases are matched with whitespace collapsed, so a line wrap cannot hide one;
 *       the type-test line must match a whole line exactly.
 *   (g) the IONOS pieces rule `rules/ionos/illustration-pieces.md` (R8), when present, opens with exactly the
 *       `small: true` + `styles: [plain, opaque-embed]` scope (the motion rule's: drawn IONOS moments only, never a
 *       composite, a device screen or a Figma reconstruction), stays at or under 3,100 bytes (R31; 3,000 before) with no hex; and
 *       `rules/ionos/small-format.md`, which the moderator also inlines for the planner, never names it (the planner
 *       never sees the pieces rule; its own planner line carries what it needs).
 *   (h) the shared device-mockup rules (R13): `uds-ui-core/rules/shared/device-mockups.md` (the physics) and
 *       `device-choice.md` (which mockup) exist, each opens with exactly the `styles: [mockup-listed]` scope (a style
 *       no render has, so agent-svc's normal inlining never picks them up; agent-svc appends them after the catalog
 *       block and the moderator loads the table only when a `[mockup]` is listed or offered; any other key fails
 *       OPEN and would inline them on every render), stays at or under 1,000 bytes, names no brand and carries no
 *       hex (shared for all brands; the brand names are the uds-style-guide's per-brand rule files), and the table
 *       carries its precedence sentence verbatim. R15: the physics keep the mockup's box at the PNG's own aspect (never
 *       stretched to the canvas), and the table's phone row takes a plain list. Their old copies stay gone: the IONOS
 *       pieces rule keeps no device table, and `ionos/asset-integration.md` no clipping example; its `[mockup]` row
 *       names the bare minimum (the UI at the `screen=` slot, the PNG above) so it never points at nothing.
 *   (i) the IONOS AI-animation templates (R23). `rules/ionos/ai-animations.md` keeps the Phase 2 scope `motion:
 *       [animation]` + `small: false`: never on a drawn small moment (`small-format-motion.md` §1). Its sibling
 *       `rules/ionos/ai-animations-small-composite.md` gives the templates back to the IONOS small legs production
 *       inlined them on: `motion: [animation]` + `small: true` + `styles:` every render style but `plain` and the opaque
 *       embeds (the composites, a Figma reconstruction, a device screen). Scope keys only narrow, so one file cannot
 *       say "large, or small and not drawn". The scope keys (agent-svc `parseRuleScope`'s five) are exactly these, the
 *       `name`s differ, and the two bodies after the frontmatter are byte-identical, so the copy can never drift.
 *   (j) R24: the IONOS small rules' byte budgets (`ionos/small-format.md` ≤ 13,500, `ionos/small-format-motion.md`
 *       ≤ 8,500; controller budgets, the composed-prompt ceilings are agent-svc's; illustration movements Task 6 moved
 *       both to measured + 500, rounded up to the next 500), and the rule lines of the R24
 *       templates. When the ChatBubble template thinks and streams by itself (its `shimmer` and `start` props, R19), the
 *       pieces rule makes the AI bubble a chat's only thinking and reply (user ruling 2026-12-01) and the motion rule
 *       gives the chat beat with `start={0.25}`. When `ionos/DeviceApp.tsx` ships (R21c), the pieces rule's device
 *       section draws a listed mockup with `<DeviceApp>` and the row's values, and never teaches `<AppWindow device>`.
 *       R26: the device section's `canvasHeight` is the canvas bottom in box px (never a bare 432, wrong on a portrait
 *       canvas), and the chat's exclusion names thinking lines or a separate thinking card (not the focused card).
 *       R27: the device section names the list and dashboard layouts (stats first, the chart last) exactly when the shipped
 *       AppWindow and DeviceApp type `layout` with them.
 *       R29: that type is read inside the exported signature only (balanced parentheses); the canvas source is named for
 *       `canvasHeight`; 765:6226's labels are the focus title plus its result card's title and subtitle (the label cap).
 *   (k) the IONOS large-format rule `rules/ionos/large-format.md` (spec 2026-12-07 §5.5) exists and opens with exactly
 *       its frontmatter: the scope `small: false` + `styles: [plain, opaque-embed]` (the only keys this script's
 *       `ruleScope()` and an agent-svc older than the `requires`/`replaces` keys read, so it never fails open), then
 *       `requires: [templates]` and the `replaces:` list agent-svc and the moderator read (each listed file exists).
 *       It stays at or under 33,000 bytes (it is inlined for the planner and for codegen), carries no hex but the
 *       boards' canvas colour, and the IONOS large planner sentence verbatim on a line of its own (the moderator
 *       requires and parses it; illustration movements: the `movement:` / `words:` fields sit before `labels:`). Its examples are the two boards only (765:6226, 765:6210; never an e2e brief),
 *       "result card" there names only the ResultCard piece (`the result card "<title>" / "<subtitle>"`, which the
 *       moderator's outcome check reads), and it maps each layout name to its `MomentLayout` prop.
 *       T12 F2: every quoted word in an example is a `<…>` slot, never sample content (the e2e planner copied the
 *       board's "Paul Lindner" and "Erledigt" into 4 of 5 briefs).
 *   (l) the shared movements rule `rules/shared/movements.md` (spec 2026-12-11, illustration movements: the rule file
 *       is the switch) exists and opens with exactly `styles: [plain]` + `stage: false` (every brand's low-fidelity
 *       illustration, small and large; never a hybrid, a device screen, a reconstruction or a STRATO stage leg; a
 *       frontmatter key agent-svc does not read fails OPEN), stays at or under 12,500 characters with no hex (it
 *       reaches every brand's prompt), and its `## Movements` and `## Recipes` tables list, in their first column,
 *       exactly the twelve movement ids, backticked, in the final order (the moderator's closed list mirrors it). The
 *       canvas guardrails and the word limits stay verbatim (whitespace collapsed). IONOS large's `replaces:` list never
 *       drops it. The small motion rule's `## Type test` table lists the same twelve ids, in order (each movement's
 *       technique; the moderator's planner line mirrors it).
 *
 * Exit codes: 0 green, 1 violation, 2 cannot determine ("read nothing" is never "clean").
 *
 * Usage:
 *   node scripts/check-small-format.mjs
 *   node scripts/check-small-format.mjs --verbose
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const VERBOSE = process.argv.includes('--verbose');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS = join(ROOT, 'skills');
const WIREFRAME_RULES = join(SKILLS, 'uds-wireframe', 'rules');
const RULE = join(WIREFRAME_RULES, 'shared', 'small-format.md');
/** The only per-brand small-format files allowed (same-path IONOS replacements, (c)). */
const BRAND_SMALL_ALLOWED = new Set([
  join(WIREFRAME_RULES, 'ionos', 'small-format.md'),
  join(WIREFRAME_RULES, 'ionos', 'small-format-motion.md'),
]);

const FRONTMATTER = '---\nsmall: true\n---';
/** The IONOS small-format rule's scope (R22): small, drawn moments only (`plain`, `opaque-embed`), as its siblings. */
const IONOS_FRONTMATTER = '---\nsmall: true\nstyles: [plain, opaque-embed]\n---';
const MAX_CHARS = 14900;
const HEX = /#[0-9A-Fa-f]{6}\b/g;

/** The opening sentence the planner must write — copied verbatim by the moderator's line (with the movements rule; the
 *  moderator's rule-less line keeps the sentence without the two fields). Illustration movements (2026-12-11): the
 *  `movement:` / `words:` fields sit before `labels:`. */
const PLANNER_SENTENCE =
  'Highlight moment (story|interaction|state): <central object> [in halo rings | on ghost cards], with <0–3 satellites> ' +
  '[linked by dashed connectors <from → to>]; the moment: <what acts> (AI|brand); movement: <id>; words: "<a / b>"; labels: ' +
  '<0–3 real nouns from the body, or none>.';

const REQUIRED = [
  PLANNER_SENTENCE,
  '--private-gradient-start',
  '--private-ai-primary-start',
  '--text-link-default',
  '--text-base',
  '--surface-subtle',
  '--text-semantic-skeleton',
  // A state's central-object slot names its layout: badge, station, cover, centre.
  '<icon> as a badge on <context object>',
  '<icon> beside <context items> (station)',
  '<icon> over <context items> (cover)',
  '<icon> on a white disc in halo rings (centre)',
  // A hybrid state is a badge on the photo card, as a slot (the photo card is never the badge).
  '<icon> as a badge on the photo card',
  // A state's icon is the brand product icon for its claim, never a shield or lock (U1).
  'When the brand has a product icon for the claim, a badge, station or centre uses it as its icon, never a drawn or system shield or lock',
  // A state's context items carry the body's own words, never invented ones (U2).
  'When the body names them one by one, they carry its own words, verbatim, as labels',
];

/** The state-layout test — one line, word for word in `small-format.md` (planner and codegen,
 *  stills and animations). */
const LAYOUT_TEST =
  'Layout (state): a claim about one named thing — compliant, verified, protected — is a **badge** ' +
  'on that thing; a recurring action on things — backup, sync, monitoring, every night — is a ' +
  '**station** beside them; a claim spanning several things — included, all domains, everywhere — ' +
  'is a **cover** over them; when the body names nothing to show, **centre**.';

/** IONOS small format (IONOS illustration Phase 2, global constraints): the planner sentence and the
 *  layout-choice test, each on a line of its own in `rules/ionos/small-format.md`. The moderator's
 *  planner line copies the sentence; agent-svc's guidance names its four layouts. */
const IONOS_RULE = join(WIREFRAME_RULES, 'ionos', 'small-format.md');
// Illustration movements (2026-12-11, Task 6): the sentence names the movement and its words before the labels (the
// moderator's planner line asks for exactly this one when the skills carry `shared/movements.md`).
const IONOS_PLANNER_SENTENCE =
  'IONOS moment (icon story|key moment|floating pieces|moment in app): <focus> [over <context>] [with <pieces>]; ' +
  'the moment: <what acts> (AI|brand); movement: <id>; words: "<a / b>"; labels: <0–3 real words from the body, or none>.';
// R24 (R20 e2e: "KI-Zusammenfassung direkt in der Tablet-App" became a key moment with no mockup): a tablet app is a
// named app too. R26 (R25 e2e: "Ihr Logo ist fertig – in drei Varianten." became floating pieces with `labels: none`): a
// finished outcome is a key moment (result) with its result card, even with several items, and its phrase is the
// card's label. R29 (R28 e2e: the planner took "the focused card with its result" for the result card and named none; R26/27
// review m-s1): the result card is a separate piece, also beside a shown deliverable, and an outcome wins over a named app
// too. The moderator's planner line mirrors each only when the inlined rule carries it.
const IONOS_LAYOUT_TEST =
  'Layout test: a user action on one control → key moment (interaction); a finished outcome (done, ready, counted) → ' +
  'key moment (result) plus a separate result card over the focused card, also when it shows the deliverable, the outcome ' +
  'phrase its label, even with several items or in a named app; several items handled together ' +
  '(upload, import) → floating pieces; an AI result (summary, reply, draft) → key moment (result) when the ' +
  'result is a card, moment in app when it lives inside a named app or channel (E-Mail, phone, a tablet app); a lasting ' +
  'claim with parts (compliant, secure, included) → icon story. A user action wins over a process, a ' +
  'process over a claim.';

/** The type test — one line, byte-identical in the motion rule (codegen) and `small-format.md`
 *  (planner). */
const TYPE_TEST =
  'Type: a process — something arrives, is forwarded, is sent, or turns into something else — ' +
  'is a **story**; the user doing something to the product — upload, connect, add, drag, click — ' +
  'is an **interaction**; a lasting claim — secure, compliant, included, every night — is a ' +
  '**state**. A user action wins over a process, a process over a claim.';

const MOTION_RULE = join(WIREFRAME_RULES, 'shared', 'small-format-motion.md');
const MOTION_FRONTMATTER = '---\nsmall: true\nmotion: [animation]\nstyles: [plain, opaque-embed]\n---';
const MOTION_MAX_CHARS = 8500;
const MOTION_HEADINGS = [
  '# Small-format motion — three highlight-moment types',
  '## Type test',
  '## One moment',
  '## Story — a morph with a climax',
  '## Interaction — a UI animation',
  '## State — the icon and its context',
  '## Background',
  '## Shared rules',
  '## Still renders',
];
const MOTION_REQUIRED = [
  'bezier(0.2, 1.8, 0.4, 1)',
  'icon story',
  'one blurred glow',
  'Only the moment overshoots, bursts a ring, or carries the glow.',
  'Everything else is secondary: no overshoot, no ring, no glow, scale changes ≤ 5 %.',
  'Nothing recoils.',
  'At most one background device per tile, in every type.',
];
/** The five morph moves, the five background devices and the four state layouts, each required
 *  as a bold defined term: a bare substring would survive deleting its definition ("unfolds",
 *  "press ripples", "a badge lands" occur elsewhere in the rule). */
const MOTION_TERMS = [
  'unfold', 'stretch', 'split', 'settle in', 'launch',
  'ripples', 'particles', 'dot field', 'dot orbit', 'light sweep',
  'badge', 'station', 'cover', 'centre',
];

const PIECES_RULE = join(WIREFRAME_RULES, 'ionos', 'illustration-pieces.md');
const PIECES_FRONTMATTER = '---\nsmall: true\nstyles: [plain, opaque-embed]\n---';
// R31: 3,000 -> 3,100 for the result card's floating-pieces place (the controller's budget; the composed ceilings never move).
const PIECES_MAX_BYTES = 3100;

/** The retired layouts and their pattern names; `\s+` so a line wrap cannot hide a phrase,
 *  `[*_]*` so Markdown emphasis cannot either. */
const RETIRED = /icon-story|cropped\s+product\s+frame|small-cropped-frame|small-icon-story|CROP,\s+not|crops[*_]*\s+the\s+frame|important\s+corner/gi;

/** Frame-layout rules agent-svc must never inline on a small canvas (`small: false` = not small). */
const NOT_SMALL = [
  'shared/constrained-viewport.md', 'shared/demonstration-frame.md', 'shared/floating-card.md',
  'shared/connector-line.md', 'ionos/feature-pop-out.md',
].map((name) => join(WIREFRAME_RULES, ...name.split('/')));
/** Large-canvas-only teaching: allowed only in a file scoped `small: false`. */
const NOT_SMALL_ONLY = /Square\s+canvas\s+override/gi;
const FM = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;
const scopedNotSmall = (text) => /^small:\s*false\s*$/m.test(text.match(FM)?.[1] ?? '');
const TEXT_EXT = new Set(['.md', '.ts', '.tsx', '.js', '.mjs', '.cjs', '.json', '.yml', '.yaml', '.txt', '.css']);

const rel = (p) => relative(ROOT, p);
const failures = [];
const fail = (check, msg) => failures.push(`FAIL (${check}) ${msg}`);

function cannotDetermine(why) {
  console.error(`CANNOT DETERMINE — ${why}`);
  process.exit(2);
}

// ── (a) + (b): the shared rule ──────────────────────────────────────────────
let ruleChars = null;
if (!existsSync(RULE)) {
  fail('a', `${rel(RULE)} is missing`);
} else {
  const text = readFileSync(RULE, 'utf8');
  ruleChars = text.length;
  if (!text.startsWith(FRONTMATTER)) {
    fail('a', `${rel(RULE)} does not start with ${JSON.stringify(FRONTMATTER)}`);
  }
  if (text.length >= MAX_CHARS) {
    fail('a', `${rel(RULE)} is ${text.length} chars (limit: under ${MAX_CHARS})`);
  }
  for (const m of text.matchAll(HEX)) {
    const line = text.slice(0, m.index).split('\n').length;
    fail('a', `${rel(RULE)}:${line} carries hex ${m[0]} (fallback hex belongs in agent-svc)`);
  }
  for (const needle of REQUIRED) {
    if (!text.includes(needle)) {
      fail('b', `${rel(RULE)} lacks ${JSON.stringify(needle)}`);
    }
  }
  const typeLines = text.split('\n').filter((l) => l.startsWith('Type: '));
  if (!text.split('\n').includes(TYPE_TEST)) {
    fail('b', `${rel(RULE)} lacks the type-test line verbatim, on a line of its own`);
  }
  if (!text.split('\n').includes(LAYOUT_TEST)) {
    fail('b', `${rel(RULE)} lacks the layout-test line verbatim, on a line of its own`);
  }
  if (existsSync(MOTION_RULE)) {
    const motionTypeLines = readFileSync(MOTION_RULE, 'utf8').split('\n').filter((l) => l.startsWith('Type: '));
    if (typeLines.length !== 1 || motionTypeLines.length !== 1 || typeLines[0] !== motionTypeLines[0]) {
      fail('b', 'the type-test line in small-format.md and small-format-motion.md differ (or are not exactly one each)');
    }
  }
}

// (b), IONOS: the planner sentence and the layout test, verbatim, when the IONOS rule is present.
if (existsSync(IONOS_RULE)) {
  const lines = readFileSync(IONOS_RULE, 'utf8').split('\n');
  if (!lines.includes(IONOS_PLANNER_SENTENCE)) {
    fail('b', `${rel(IONOS_RULE)} lacks the IONOS planner sentence verbatim, on a line of its own`);
  }
  if (!lines.includes(IONOS_LAYOUT_TEST)) {
    fail('b', `${rel(IONOS_RULE)} lacks the IONOS layout test verbatim, on a line of its own`);
  }
}

// ── (c): per-brand small-format files — only the two IONOS replacements ──────
const scopedSmall = (text) => /^small:\s*true\s*$/m.test(text.match(FM)?.[1] ?? '');
if (existsSync(WIREFRAME_RULES)) {
  for (const file of walk(WIREFRAME_RULES)) { // `walk` is hoisted from (d)
    const parts = relative(WIREFRAME_RULES, file).split(/[\\/]/);
    const name = parts[parts.length - 1];
    if (parts[0] === 'shared' || !name.startsWith('small-format') || !name.endsWith('.md')) continue;
    if (!BRAND_SMALL_ALLOWED.has(file)) {
      fail('c', `${rel(file)} is a per-brand small-format file (only ionos/small-format.md and ionos/small-format-motion.md may replace the shared ones)`);
    } else if (!scopedSmall(readFileSync(file, 'utf8'))) {
      fail('c', `${rel(file)} lacks \`small: true\` in its frontmatter (a same-path replacement keeps the shared file's small scope)`);
    } else if (file === IONOS_RULE && !readFileSync(file, 'utf8').startsWith(`${IONOS_FRONTMATTER}\n`)) {
      // R22 (R18 review): without the style scope the IONOS rule shadowed prod's shared rule on IONOS ≤512 composites,
      // stage layers, reconstructions and device screens (agent-svc replaces a shared file only with a MATCHED brand file).
      fail('c', `${rel(file)} does not open with exactly ${JSON.stringify(IONOS_FRONTMATTER)} (drawn IONOS moments only, like its motion and pieces siblings)`);
    }
  }
}

// ── (d): no retired layout anywhere under skills/ ───────────────────────────
if (!existsSync(SKILLS)) cannotDetermine(`${rel(SKILLS)} not found`);

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (entry.isFile() && TEXT_EXT.has(extname(entry.name))) yield full;
  }
}

let scanned = 0;
let markdown = 0;
for (const file of walk(SKILLS)) {
  scanned += 1;
  if (file.endsWith('.md')) markdown += 1;
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(RETIRED)) {
    const line = text.slice(0, m.index).split('\n').length;
    fail('d', `${rel(file)}:${line} names a retired layout: ${JSON.stringify(m[0].replace(/\s+/g, ' '))}`);
  }
  if (!scopedNotSmall(text)) {
    for (const m of text.matchAll(NOT_SMALL_ONLY)) {
      const line = text.slice(0, m.index).split('\n').length;
      fail('d', `${rel(file)}:${line} teaches ${JSON.stringify(m[0].replace(/\s+/g, ' '))} in a file a small canvas can read (scope it \`small: false\`)`);
    }
  }
}
if (markdown === 0) cannotDetermine(`scanned ${scanned} files under ${rel(SKILLS)} but no Markdown — wrong root?`);
for (const file of NOT_SMALL) {
  if (!existsSync(file)) fail('d', `${rel(file)} is missing`);
  else if (!scopedNotSmall(readFileSync(file, 'utf8'))) fail('d', `${rel(file)} lacks the \`small: false\` frontmatter (it teaches a product frame)`);
}

// ── (e): the embed rules name the photo as the central object ───────────────
const EMBED_SENTENCE =
  'On a small canvas (both sides ≤ 512px) the generated photo is the central object of the ' +
  'highlight moment (uds-wireframe shared/small-format.md)';
for (const name of ['embed-floating-intersect.md', 'embed-inline-asset.md', 'embed-image-backdrop-full.md', 'embed-interface-asset.md']) {
  const file = join(SKILLS, 'uds-ui-core', 'rules', 'shared', name);
  if (!existsSync(file)) {
    fail('e', `${rel(file)} is missing`);
  } else if (!readFileSync(file, 'utf8').replace(/\s+/g, ' ').includes(EMBED_SENTENCE)) {
    fail('e', `${rel(file)} lacks the small-canvas central-object sentence`);
  }
}

// ── (f): the motion rule ────────────────────────────────────────────────────
let motionChars = null;
if (!existsSync(MOTION_RULE)) {
  fail('f', `${rel(MOTION_RULE)} is missing`);
} else {
  const text = readFileSync(MOTION_RULE, 'utf8');
  motionChars = text.length;
  if (!text.startsWith(`${MOTION_FRONTMATTER}\n`)) {
    fail('f', `${rel(MOTION_RULE)} does not open with exactly ${JSON.stringify(MOTION_FRONTMATTER)}`);
  }
  if (text.length > MOTION_MAX_CHARS) {
    fail('f', `${rel(MOTION_RULE)} is ${text.length} chars (limit: ${MOTION_MAX_CHARS})`);
  }
  for (const m of text.matchAll(HEX)) {
    const line = text.slice(0, m.index).split('\n').length;
    fail('f', `${rel(MOTION_RULE)}:${line} carries hex ${m[0]} (colours are token roles or white)`);
  }
  const lines = text.split('\n');
  for (const heading of MOTION_HEADINGS) {
    if (!lines.includes(heading)) fail('f', `${rel(MOTION_RULE)} lacks the heading ${JSON.stringify(heading)}`);
  }
  if (!lines.includes(TYPE_TEST)) {
    fail('f', `${rel(MOTION_RULE)} lacks the type-test line verbatim, on a line of its own`);
  }
  const flat = text.replace(/\s+/g, ' ');
  for (const needle of MOTION_REQUIRED) {
    if (!flat.includes(needle)) fail('f', `${rel(MOTION_RULE)} lacks ${JSON.stringify(needle)}`);
  }
  for (const term of MOTION_TERMS) {
    if (!flat.includes(`**${term}**`)) fail('f', `${rel(MOTION_RULE)} does not define ${JSON.stringify(term)} (as **${term}**)`);
  }
}

// ── (g): the IONOS pieces rule ──────────────────────────────────────────────
let piecesBytes = null;
if (existsSync(PIECES_RULE)) {
  const text = readFileSync(PIECES_RULE, 'utf8');
  piecesBytes = Buffer.byteLength(text, 'utf8');
  if (!text.startsWith(`${PIECES_FRONTMATTER}\n`)) {
    fail('g', `${rel(PIECES_RULE)} does not open with exactly ${JSON.stringify(PIECES_FRONTMATTER)}`);
  }
  if (piecesBytes > PIECES_MAX_BYTES) {
    fail('g', `${rel(PIECES_RULE)} is ${piecesBytes} bytes (limit: ${PIECES_MAX_BYTES})`);
  }
  for (const m of text.matchAll(HEX)) {
    const line = text.slice(0, m.index).split('\n').length;
    fail('g', `${rel(PIECES_RULE)}:${line} carries hex ${m[0]}`);
  }
}
if (existsSync(IONOS_RULE) && readFileSync(IONOS_RULE, 'utf8').includes('illustration-pieces')) {
  fail('g', `${rel(IONOS_RULE)} names illustration-pieces.md, which the moderator's planner never sees`);
}

// ── (h): the shared device-mockup rules ────────────────────────────────────
const UI_SHARED = join(SKILLS, 'uds-ui-core', 'rules', 'shared');
const DEVICE_RULES = ['device-mockups.md', 'device-choice.md'].map((n) => join(UI_SHARED, n));
const DEVICE_FRONTMATTER = '---\nstyles: [mockup-listed]\n---';
const DEVICE_MAX_BYTES = 1000;
// The UDS brands, from the style guide's per-brand rule files (`<brand>.md`, `<brand>-*.md`; `shared-*` is not a brand).
const STYLE_RULES = join(SKILLS, 'uds-style-guide', 'rules');
if (!existsSync(STYLE_RULES)) cannotDetermine(`${rel(STYLE_RULES)} not found (the brand list)`);
const BRANDS = [...new Set(readdirSync(STYLE_RULES).filter((f) => f.endsWith('.md')).map((f) => f.split(/[-.]/)[0]))].filter((b) => b !== 'shared');
if (!BRANDS.includes('ionos') || !BRANDS.includes('strato')) cannotDetermine(`brand list from ${rel(STYLE_RULES)} lacks ionos or strato: ${BRANDS.join(', ')}`);
const BRAND_NAME = new RegExp(`\\b(${BRANDS.join('|')})\\b`, 'i');
const DEVICE_PRECEDENCE = "The brand's layout rules decide whether a device appears; this table decides which.";
const deviceBytes = [];
for (const file of DEVICE_RULES) {
  if (!existsSync(file)) { fail('h', `${rel(file)} is missing`); continue; }
  const text = readFileSync(file, 'utf8');
  const bytes = Buffer.byteLength(text, 'utf8');
  deviceBytes.push(`${relative(UI_SHARED, file)} ${bytes} B`);
  if (!text.startsWith(`${DEVICE_FRONTMATTER}\n`)) fail('h', `${rel(file)} does not open with exactly ${JSON.stringify(DEVICE_FRONTMATTER)}`);
  if (bytes > DEVICE_MAX_BYTES) fail('h', `${rel(file)} is ${bytes} bytes (limit: ${DEVICE_MAX_BYTES})`);
  for (const m of text.matchAll(HEX)) fail('h', `${rel(file)}:${text.slice(0, m.index).split('\n').length} carries hex ${m[0]}`);
  const brand = text.match(BRAND_NAME);
  if (brand) fail('h', `${rel(file)} names the brand ${JSON.stringify(brand[0])} (shared for all brands)`);
}
if (existsSync(DEVICE_RULES[1]) && !readFileSync(DEVICE_RULES[1], 'utf8').replace(/\s+/g, ' ').includes(DEVICE_PRECEDENCE)) {
  fail('h', `${rel(DEVICE_RULES[1])} lacks ${JSON.stringify(DEVICE_PRECEDENCE)}`);
}
// R15 (review I2, m7; e2e E1, E2): the PNG keeps its aspect, one scale factor, never cropped; a plain list (no device
// named) is a phone; the table picks the device first and an iPad's orientation from the content alone, so a named
// tablet never lands in the landscape row.
const DEVICE_REQUIRED = [
  [DEVICE_RULES[0], 'at its own aspect'], [DEVICE_RULES[0], 'one scale factor'], [DEVICE_RULES[0], 'never stretched to the canvas'],
  [DEVICE_RULES[0], 'never cropped'],
  [DEVICE_RULES[1], 'inbox or list → a phone'],
  // R18 (user ruling 2026-12-01): an iPad is landscape (an app window's shape) by default; portrait only for a chat or an
  // inbox the copy places on a tablet. A mockup already listed is used as listed: the table only picks one.
  [DEVICE_RULES[1], 'portrait only for a chat or an inbox the copy places on a tablet'], [DEVICE_RULES[1], 'use it as listed'],
];
for (const [file, phrase] of DEVICE_REQUIRED) {
  if (existsSync(file) && !readFileSync(file, 'utf8').replace(/\s+/g, ' ').includes(phrase)) fail('h', `${rel(file)} lacks ${JSON.stringify(phrase)}`);
}
if (existsSync(DEVICE_RULES[1])) {
  const clauses = readFileSync(DEVICE_RULES[1], 'utf8').split(/(?<=[.;])\s|\n/);
  for (const l of clauses.filter((x) => /landscape/.test(x))) {
    if (/tablet/i.test(l)) fail('h', `${rel(DEVICE_RULES[1])}: "tablet" sits in a landscape row (${JSON.stringify(l.trim())}); the device comes first, the orientation from the content`);
  }
  // R18: lists and call rows are no longer portrait (an app moment on a tablet is a landscape iPad)
  for (const l of clauses.filter((x) => /portrait/.test(x))) {
    if (/call rows|\blist\b/i.test(l)) fail('h', `${rel(DEVICE_RULES[1])}: a list or call rows sit in a portrait row (${JSON.stringify(l.trim())}); portrait is only a chat or an inbox on a tablet`);
  }
}
if (existsSync(PIECES_RULE)) {
  const flat = readFileSync(PIECES_RULE, 'utf8').replace(/\s+/g, ' ');
  for (const copy of ['a call screen', 'a calendar week', 'the 11-inch', 'an iPad never stands in', 'canvas edge cut it']) {
    if (flat.includes(copy)) fail('h', `${rel(PIECES_RULE)} still carries the device table (${JSON.stringify(copy)}); it lives in ${rel(DEVICE_RULES[1])}`);
  }
  // R18 (R16 e2e T2): codegen re-applied the table and dropped a listed landscape iPad; a listed mockup is used as listed.
  if (!flat.includes('as listed, never swapped or dropped')) fail('h', `${rel(PIECES_RULE)} lacks "as listed, never swapped or dropped" for a listed [mockup]`);
  if (/the one the Device choice table picks/i.test(flat)) fail('h', `${rel(PIECES_RULE)} still lets codegen re-pick the listed mockup ("the one the Device choice table picks")`);
  // R15 (e2e E3): AppWindow device does a phone's corners and safe area; codegen added its own padding and radius.
  if (!flat.includes('no padding, radius or wrapper')) fail('h', `${rel(PIECES_RULE)} lacks "no padding, radius or wrapper" for <AppWindow device>`);
  // R15 (e2e E4): a ResultCard is the compact outcome summary of board 765:6226, never "the finished deliverable".
  if (flat.includes('finished deliverable')) fail('h', `${rel(PIECES_RULE)} still calls the ResultCard "the finished deliverable"`);
  if (!flat.includes('finished outcome')) fail('h', `${rel(PIECES_RULE)} lacks the ResultCard's "finished outcome"`);
  // R31 (R30 stability: a declared outcome in floating pieces had no place): the result card lands below the last pill.
  // The moderator's outcome field and repair are gated on this exact phrase, so it never disappears unseen.
  if (!flat.includes('a result card below the last pill, offset left')) fail('h', `${rel(PIECES_RULE)} lacks the floating-pieces result card ("a result card below the last pill, offset left")`);
}
const ASSET_INTEGRATION = join(SKILLS, 'uds-ui-core', 'rules', 'ionos', 'asset-integration.md');
if (existsSync(ASSET_INTEGRATION)) {
  const text = readFileSync(ASSET_INTEGRATION, 'utf8');
  for (const copy of ["overflow: 'hidden'", 'clipped to the exact screen slot', 'Do NOT guess the inset']) {
    if (text.includes(copy)) fail('h', `${rel(ASSET_INTEGRATION)} still carries the mockup clipping copy (${JSON.stringify(copy)}); the physics live in ${rel(DEVICE_RULES[0])}`);
  }
  // R15 (review m3): on a leg without the shared rules the row is all there is: it names the slot and the layer itself.
  const row = text.split('\n').find((l) => l.startsWith('| `[mockup]`')) ?? '';
  for (const need of ['`screen=` slot', 'PNG above']) {
    if (!row.includes(need)) fail('h', `${rel(ASSET_INTEGRATION)}'s \`[mockup]\` row lacks ${JSON.stringify(need)} (it must not only point at rules a leg may not get)`);
  }
}

// R18 (R16 e2e T3/T4): the planner copies the IONOS small-format examples near verbatim, and 765:5806 called the focused
// AI card "the result card", so the real ResultCard piece was never picked. In the examples, "result card" names only the
// ResultCard piece, always with its quoted title and subtitle: `the result card "<title>" / "<subtitle>"`; and at least one
// example shows it (board 765:6226).
if (existsSync(IONOS_RULE)) {
  const ionosText = readFileSync(IONOS_RULE, 'utf8');
  const examples = ionosText.split('\n').filter((l) => /^- \*\*\d+:\d+\*\*/.test(l));
  if (examples.length === 0) fail('h', `${rel(IONOS_RULE)} has no board examples ("- **<node>** …" lines)`);
  // R22 (R18 review m-b): every list line of the examples block is a board example in the parsed form, and there are
  // exactly EXPECTED_EXAMPLES of them, so a line written another way cannot be skipped silently.
  const block = ionosText.slice(ionosText.indexOf('Examples (the boards):'));
  const listed = block.split('\n').filter((l) => l.startsWith('- '));
  for (const l of listed) if (!/^- \*\*\d+:\d+\*\* \(/.test(l)) fail('h', `${rel(IONOS_RULE)}: an example line is not in the "- **<node>** (…)" form: ${JSON.stringify(l.slice(0, 60))}`);
  const EXPECTED_EXAMPLES = 6;
  if (listed.length !== EXPECTED_EXAMPLES) fail('h', `${rel(IONOS_RULE)} has ${listed.length} examples (expected ${EXPECTED_EXAMPLES}; update the count with the boards)`);
  // R22 (R18-I1): §7 lets a result card carry the body's outcome phrase, as it lets a status pill carry its status word.
  if (!ionosText.replace(/\s+/g, ' ').includes("a result card's title and subtitle: the body's outcome phrase, verbatim, split at its natural break")) {
    fail('h', `${rel(IONOS_RULE)} §7 lacks the result card's label exception`);
  }
  let resultCardExamples = 0;
  for (const l of examples) {
    const uses = l.match(/result card/gi)?.length ?? 0;
    const piece = l.match(/the result card "[^"]+" \/ "[^"]+"/g)?.length ?? 0;
    if (uses > piece) fail('h', `${rel(IONOS_RULE)}: an example says "result card" for something other than the ResultCard piece (${JSON.stringify(l.slice(0, 60))}…); name the focused card "the "<title>" card"`);
    resultCardExamples += piece;
  }
  // R29 (user ruling 2026-12-01, "Both: variants + result card"; the label cap): on 765:6226 the focused card's title and the
  // result card's title and subtitle are the 3 labels.
  const board6226 = examples.find((l) => l.startsWith('- **765:6226**')) ?? '';
  const card = board6226.match(/the result card "([^"]+)" \/ "([^"]+)"/);
  const labels6226 = (board6226.match(/labels: (.*)\.$/)?.[1] ?? '').split(', ');
  if (!card || labels6226.length !== 3 || !labels6226.includes(card[1]) || !labels6226.includes(card[2])) {
    fail('h', `${rel(IONOS_RULE)}: 765:6226's labels are not the focus title plus its result card's title and subtitle (${JSON.stringify(labels6226)})`);
  }
  if (resultCardExamples === 0) fail('h', `${rel(IONOS_RULE)}: no example shows the ResultCard piece (\`the result card "<title>" / "<subtitle>"\`, board 765:6226)`);
}

// R17 (user ruling 2026-11-30, "Keep STRATO as is"): mockups stay available to every brand, but only IONOS layouts call
// for one. The drawn phone-shaped-frame lines in the shared rules every brand reads keep their pre-R13 wording: they
// never send a brand to a phone mockup.
for (const name of ['uds-ui-core/rules/shared/frame-anatomy.md', 'uds-wireframe/rules/shared/constrained-viewport.md']) {
  const file = join(SKILLS, ...name.split('/'));
  if (!existsSync(file)) { fail('h', `${rel(file)} is missing`); continue; }
  const flat = readFileSync(file, 'utf8').replace(/\s+/g, ' ');
  if (/phone mockup/i.test(flat)) fail('h', `${rel(file)} names the phone mockup (a shared rule every brand reads; only IONOS layouts call for a mockup)`);
}

// ── (i): the IONOS AI-animation templates and their small-composite copy (R23) ──
// Before Phase 2 commit 11f9710 production inlined `ionos/ai-animations.md` on every animated IONOS render. The copy
// gives it back to the IONOS small legs Phase 2 must leave untouched. agent-svc's render styles (`ruleScope.ts`
// `deriveRenderContext`): the seven embed styles, `bare-interface`, `reconstruct` and `plain`; minus `plain` and the
// five opaque embeds (background-full, background-pointer, interface-asset, floating-card, inline-asset) that leaves:
const AI_ANIMATIONS = join(WIREFRAME_RULES, 'ionos', 'ai-animations.md');
const AI_ANIMATIONS_COPY = join(WIREFRAME_RULES, 'ionos', 'ai-animations-small-composite.md');
const AI_ANIMATIONS_COPY_STYLES = ['product-pop-out', 'device-mockup', 'reconstruct', 'bare-interface'];
/** agent-svc `parseRuleScope`, the six keys it reads (any other frontmatter line is no scope). The newer
 *  `requires`/`replaces` keys (agent-svc, IONOS large format) are deliberately not read here: they never narrow the
 *  scope, and (k) pins them as exact frontmatter text. */
function ruleScope(text) {
  const fm = text.match(FM)?.[1];
  if (fm === undefined) return null;
  const scope = {};
  for (const key of ['styles', 'motion']) {
    const m = fm.match(new RegExp(`^${key}:\\s*\\[(.*)\\]\\s*$`, 'm'));
    if (m) scope[key] = m[1].split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
  }
  for (const key of ['decorative', 'small', 'wide', 'stage']) {
    const m = fm.match(new RegExp(`^${key}:\\s*(true|false)\\s*$`, 'm'));
    if (m) scope[key] = m[1] === 'true';
  }
  return scope;
}
const frontmatterName = (text) => text.match(FM)?.[1].match(/^name:\s*(\S+)\s*$/m)?.[1];
const ruleBody = (text) => text.slice(text.match(FM)?.[0].length ?? 0);
if (existsSync(AI_ANIMATIONS)) {
  const original = readFileSync(AI_ANIMATIONS, 'utf8');
  const want = { motion: ['animation'], small: false };
  if (JSON.stringify(ruleScope(original)) !== JSON.stringify(want)) {
    fail('i', `${rel(AI_ANIMATIONS)}'s scope is ${JSON.stringify(ruleScope(original))}, not ${JSON.stringify(want)} (never on a drawn small moment)`);
  }
  if (!existsSync(AI_ANIMATIONS_COPY)) {
    fail('i', `${rel(AI_ANIMATIONS_COPY)} is missing: IONOS small composites lose the AI-animation templates production gives them`);
  } else {
    const copy = readFileSync(AI_ANIMATIONS_COPY, 'utf8');
    const wantCopy = { styles: AI_ANIMATIONS_COPY_STYLES, motion: ['animation'], small: true };
    if (JSON.stringify(ruleScope(copy)) !== JSON.stringify(wantCopy)) {
      fail('i', `${rel(AI_ANIMATIONS_COPY)}'s scope is ${JSON.stringify(ruleScope(copy))}, not ${JSON.stringify(wantCopy)}`);
    }
    if (!frontmatterName(copy) || frontmatterName(copy) === frontmatterName(original)) {
      fail('i', `${rel(AI_ANIMATIONS_COPY)} needs a frontmatter name of its own (not ${JSON.stringify(frontmatterName(original))})`);
    }
    if (!FM.test(original) || !FM.test(copy) || ruleBody(original) !== ruleBody(copy)) {
      fail('i', `${rel(AI_ANIMATIONS_COPY)}'s body is not byte-identical to ${rel(AI_ANIMATIONS)}'s (after the frontmatter)`);
    }
  }
} else if (existsSync(AI_ANIMATIONS_COPY)) {
  fail('i', `${rel(AI_ANIMATIONS_COPY)} exists without ${rel(AI_ANIMATIONS)}, the file it copies`);
}

// ── (j): the IONOS small budgets and the R24 template lines ─────────────────
// The controller's byte budgets for the IONOS small rules (composed-prompt ceilings live in agent-svc and never move).
const IONOS_MOTION_RULE = join(WIREFRAME_RULES, 'ionos', 'small-format-motion.md');
// Illustration movements (2026-12-11, Task 6): 12,000 / 7,000 → 13,500 / 8,500 (measured 12,847 / 7,688 + 500, rounded up to
// the next 500). The movement fields, the sibling sentence, the words exception, the no-cue family, the interaction pieces'
// import and every board example's movement and words (small-format.md), and section 5's beats per movement within the
// four families (small-format-motion.md) did not fit in the 21 / 12 bytes of headroom left; duplicated lines were cut first.
// Fix round 1 (connect in a key moment, press-started movements, the hybrid's board beats kept verbatim, write's AI
// branch) landed within these caps: 12,891 / 8,498 bytes.
// Final review I1b (2026-12-11): small-format.md 13,500 → 15,000 (measured 14,066 + 500 = 14,566, rounded up to the next
// 500): section 4's "Key moment by movement" table, one row per key-moment movement keyed by its id (focus size and
// centre, the context card's role, the floating piece), in the proportions table's shares-of-432 form. Motion rule unchanged.
// Illustration movements, Task 10 (2026-12-11): the cut is per reader, not in the files — `<!-- omit: … -->` blocks and
// agent-svc's per-movement slice (`check-movement-slices.mjs`) — so the files' bytes barely move: small-format.md 14,066 →
// 14,081 (its sibling sentence and no-cue line out, its marker lines in), small-format-motion.md 8,498 → 8,498 (its press
// without `act`'s row, the hybrid's interaction beat inlined). Measured + 500 lands in the same buckets: both caps stay.
// What codegen and the planner read went down: the composed-size ceilings (agent-svc) and the planner sizes (the Task 10
// report).
// Task 10 fix round 1 (2026-12-11): small-format.md gains the key-moment table's `connect`, `gather` row (14,157 B, the same
// bucket); small-format-motion.md's section 5 intro splits its hybrid-neutral beat from the movement's sentences, which go
// in an `omit: hybrid` block (8,549 B): 8,500 -> 9,500 (measured + 500, rounded up to the next 500).
// Task 12 (2026-12-14): small-format.md's pieces table names SubContentCard's `row` (14,290 B, the same bucket); its fix
// round 1 makes an icon row always `row`, its glyph plain (14,426 B + 500, the same bucket).
// Task 15 (2026-12-14, spec Addendum B item 2): small-format-motion.md's `set-up` beat types a named input first (8,634 B
// + 500, the same bucket); its fix round 1 widens small-format.md's set-up card to hold a 28-character value (14,426 B,
// unchanged).
const IONOS_BUDGETS = [[IONOS_RULE, 15000], [IONOS_MOTION_RULE, 9500]];
for (const [file, max] of IONOS_BUDGETS) {
  if (!existsSync(file)) continue;
  const bytes = Buffer.byteLength(readFileSync(file, 'utf8'), 'utf8');
  if (bytes > max) fail('j', `${rel(file)} is ${bytes} bytes (budget: ${max})`);
}
// R24 (user ruling 2026-12-01, "the chat bubble for ai thinking process and reaction should be exclusive"): once the
// ChatBubble template thinks and streams by itself (R19: its `shimmer` and `start` props), a chat's AI thinking and
// reply are only that bubble, and moment in app starts its thinking after the window's rows (`start={0.25}`).
const IONOS_TEMPLATES = join(SKILLS, 'uds-ui-core', 'templates', 'product-pop-out', 'ionos');
const templateParams = (name) => {
  const file = join(IONOS_TEMPLATES, `${name}.tsx`);
  if (!existsSync(file)) return null;
  const m = readFileSync(file, 'utf8').match(new RegExp(`export function ${name}\\(\\{([^}]*)\\}`));
  return m ? m[1].split(',').map((p) => p.trim().split(/[\s=]/)[0]).filter(Boolean) : null;
};
const chatReply = ['shimmer', 'start'].every((p) => (templateParams('ChatBubble') ?? []).includes(p));
if (chatReply && existsSync(PIECES_RULE)) {
  const flat = readFileSync(PIECES_RULE, 'utf8').replace(/\s+/g, ' ');
  // R26 (R24 review m-r3): "a thinking card" alone read as the key moment's focused AiThinkingCard, which holds the bubbles.
  for (const need of ["In a chat the AI's thinking and reply are only this `from=\"ai\"` bubble", 'never thinking lines (`InlineAiThinking`, `AiTextLines`) or a separate thinking card']) {
    if (!flat.includes(need)) fail('j', `${rel(PIECES_RULE)} lacks the exclusive AI chat bubble (${JSON.stringify(need)})`);
  }
  if (flat.includes('the result its thinking lines turn into')) fail('j', `${rel(PIECES_RULE)} still turns thinking lines into the AI reply`);
}
if (chatReply && existsSync(IONOS_MOTION_RULE)) {
  const flat = readFileSync(IONOS_MOTION_RULE, 'utf8').replace(/\s+/g, ' ');
  const bullet = flat.match(/- A chat: .*?(?= - |$)/)?.[0] ?? '';
  if (!bullet.includes('`ChatBubble`') || !bullet.includes('`start={0.25}`')) fail('j', `${rel(IONOS_MOTION_RULE)} lacks the chat beat ("- A chat: … \`ChatBubble\` … \`start={0.25}\`")`);
}
// R24 (R21c): `DeviceApp` owns a listed mockup's geometry; the rule names it with the row's values and never teaches a
// bare `<AppWindow device …>` again (R21c concern 5: it brings back codegen's slot arithmetic).
if (existsSync(join(IONOS_TEMPLATES, 'DeviceApp.tsx')) && existsSync(PIECES_RULE)) {
  const text = readFileSync(PIECES_RULE, 'utf8');
  const section = text.slice(Math.max(0, text.indexOf('## Device mockups'))).replace(/\s+/g, ' ');
  // R26 (R24 review m-r1): `canvasHeight` is the canvas bottom in box px, 432 only when the canvas is not taller than wide
  // (the box is centred and scaled to the shorter side: a portrait canvas ends at 216 + 216 * height / width).
  // R29 (R26/27 review m-s2): the canvas's `width`/`height` are named by their source, beside DeviceApp's own `width` prop.
  for (const need of ['`<DeviceApp>`', '`file`, `size`, `screen` copied from its row', '`canvasHeight={216 + 216 * height / Math.min(width, height)}` (the canvas bottom in box px, from `useVideoConfig()`)']) {
    if (!section.includes(need)) fail('j', `${rel(PIECES_RULE)}'s device section lacks ${JSON.stringify(need)}`);
  }
  if (section.includes('canvasHeight={432}')) fail('j', `${rel(PIECES_RULE)} gives \`canvasHeight={432}\`, wrong on a portrait canvas`);
  if (/AppWindow device|<AppWindow[^>]*\bdevice\b/.test(text)) fail('j', `${rel(PIECES_RULE)} still teaches a bare \`<AppWindow device>\` (DeviceApp owns the device geometry)`);
}
// R27 (R21d): AppWindow's `layout="list"` and `"dashboard"` fill the screen by construction. The device section names them
// exactly when the shipped AppWindow and DeviceApp both type `layout` with them (agent-svc's marker reads the same unions),
// and a dashboard's cards come stats first, the chart last (the last given card takes the main cell).
// R29 (R26/27 review m-s3): read only the exported signature (its balanced parentheses), so a props alias followed by a
// later `layout?:` elsewhere in the file can never open the gate.
const signatureOf = (src, name) => {
  const head = `export function ${name}(`;
  const start = src.indexOf(head);
  if (start < 0) return null;
  for (let i = start + head.length - 1, depth = 0; i < src.length; i += 1) {
    if (src[i] === '(') depth += 1;
    else if (src[i] === ')' && (depth -= 1) === 0) return src.slice(start, i + 1);
  }
  return null;
};
const layoutUnion = (name) => {
  const file = join(IONOS_TEMPLATES, `${name}.tsx`);
  if (!existsSync(file)) return null;
  const m = signatureOf(readFileSync(file, 'utf8'), name)?.match(/\blayout\?:\s*([^;}]+)[;}]/);
  return m ? [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) : null;
};
const fillLayouts = ['AppWindow', 'DeviceApp'].every((n) => ['list', 'dashboard'].every((l) => (layoutUnion(n) ?? []).includes(l)));
if (existsSync(join(IONOS_TEMPLATES, 'DeviceApp.tsx')) && existsSync(PIECES_RULE)) {
  const text = readFileSync(PIECES_RULE, 'utf8');
  const section = text.slice(Math.max(0, text.indexOf('## Device mockups'))).replace(/\s+/g, ' ');
  if (fillLayouts) {
    for (const need of ['`layout` "chat", "list" or "dashboard"', '(stats first, the chart last)']) {
      if (!section.includes(need)) fail('j', `${rel(PIECES_RULE)}'s device section lacks ${JSON.stringify(need)} (the shipped AppWindow fills a list and a dashboard)`);
    }
  } else if (/"list"|"dashboard"/.test(section)) {
    fail('j', `${rel(PIECES_RULE)} names the list or dashboard layout, which the shipped AppWindow/DeviceApp do not type`);
  }
}

// ── (k): the IONOS large-format rule ────────────────────────────────────────
// Spec 2026-12-07 §5.5/§5.6. The frontmatter is an interface: agent-svc (Task 5) reads `requires`/`replaces`, the
// moderator (Task 9) gates on the file, both inline it. Its body is the planner's and codegen's only large-format text.
const IONOS_LARGE_RULE = join(WIREFRAME_RULES, 'ionos', 'large-format.md');
const IONOS_LARGE_REPLACES = [
  'uds-wireframe/rules/shared/demonstration-frame.md', 'uds-wireframe/rules/shared/floating-card.md',
  'uds-wireframe/rules/shared/constrained-viewport.md', 'uds-wireframe/rules/shared/connector-line.md',
  'uds-wireframe/rules/shared/placeholder-bars.md', 'uds-wireframe/rules/ionos/feature-pop-out.md',
  'uds-wireframe/rules/ionos/ai-animations.md', 'uds-ui-core/rules/shared/frame-anatomy.md',
  'uds-ui-core/rules/shared/wide-format.md', 'uds-ui-core/rules/ionos/product-frame-color.md',
  // The hybrid embed geometry, inline-asset included (the rule's own hybrid section places the photo).
  'uds-ui-core/rules/shared/embed-preamble.md', 'uds-ui-core/rules/shared/embed-image-backdrop-full.md',
  'uds-ui-core/rules/shared/embed-image-backdrop-pointer.md', 'uds-ui-core/rules/shared/embed-color-harmony.md',
  'uds-ui-core/rules/shared/embed-floating-intersect.md', 'uds-ui-core/rules/shared/embed-interface-asset.md',
  'uds-ui-core/rules/ionos/image-backdrop.md', 'uds-ui-core/rules/shared/embed-inline-asset.md',
];
const IONOS_LARGE_FRONTMATTER =
  `---\nsmall: false\nstyles: [plain, opaque-embed]\nrequires: [templates]\nreplaces: [${IONOS_LARGE_REPLACES.join(', ')}]\n---`;
// 12,000 -> 12,500 (controller ruling, Task 4 fix round 3: the replaced embed geometry moved into the rule).
// 12,500 -> 13,000 (ruling R-FW9, final-review fix wave: layout precedence, a typechecking example with the pill's fade,
// the context row, the cursor and the loop clause; duplicated phrasing trimmed first).
// 13,000 -> 13,500 (T12 fix wave ruling F6: slotted examples, the pill / result-title / chat caps, the window inset;
// duplicated phrasing trimmed first).
// 13,500 -> 20,000 (round 2, Task 5: the natural cursor, the interaction table, the six site layouts, margins and a
// brand-press example; measured 19,159 bytes + 500, rounded up to the next 500). The travel/since, outcome-on-since and review-cleanup follow-ups: 19,596, fits.
// 20,000 -> 21,000 (round 2 final-review fix wave W11: the list-type clause and caps, the popover placement, the hybrid
// line, metric-based cursor points and the suggestion/hover timing; measured 20,436 bytes + 500, rounded up to the next 500).
// Tick boxes as CheckRows (coordinator ruling): 20,429, fits.
// 21,000 -> 22,000 (Task 9h H3: the focused card hugs its content, menus in `focusOverlay` past the card, a select-box
// example; measured 21,478 bytes + 500, rounded up to the next 500).
// 22,000 -> 23,500 (Task 9i: the drawn TextField, the cursor's `rest`, conditional pills, the type / tabs / menu-pick /
// selection clauses and the chat's verbatim request with `lines`; measured 22,979 bytes + 500, rounded up to the next 500).
// 23,500 -> 24,000 (Task 9i fix round: precedence (3) names the product the moment happens in as the main frame; the
// small chat card's 2-line request in a 4 px stack; measured 23,252 bytes + 500, rounded up to the next 500).
// Task 9j (the card fits its content and grows within the canvas, every card keeps its head row, the chat's 3 + 2 lines
// in an 8 px stack without the fit arithmetic, neutral placeholders): measured 23,246 bytes + 500 = 23,746, the same
// bucket: 24,000 stays. Its fix round (`b.h` stays the slot's; the FocusCard sentence reworded): 23,238, the same bucket.
// 24,000 -> 25,500 (Task 9k K1: a copy with no action is a show moment — the interaction paragraph, the table's show row,
// no cursor, no button without the copy's verb, the plan sentence's claim, and a show-moment example; measured 24,649
// bytes + 500, rounded up to the next 500).
// 25,500 -> 29,500 (illustration movements, Task 7: the sentence's movement and words; a movement fills the four
// families and picks one only with no routing cue; positions are defaults a movement overrides with `place`; the words
// are real; the table draws a start state or an act moment; section 5's beats per movement beside the hybrid's kept
// beats; pills and result titles may take the words; the AI example becomes a `write` and a `gather` example arranges with
// `place`; the board examples name their movement and words; measured 28,802 bytes + 500, rounded up to the next 500).
// 29,500 -> 30,000 (Task 7 fix round 1: with a movement a pure claim plays its movement, no claim card (section 2's claim
// bullet, section 3's show sentence, section 10); the AI board types only the brief's words, by 60 %, else thinking lines;
// the gather pieces take their box; measured 29,272 bytes + 500, rounded up to the next 500).
// Task 10 (2026-12-11): 29,391 → 29,763 bytes (the `omit:` marker lines, the gather example's `### \`gather\`` heading;
// the no-cue family line and the AI clause out). It fits 30,000; measured + 500 (30,263) would raise it, so it stays — the
// bytes each reader gets went down (codegen: a movement's slice, a hybrid none of the movement text; the planner: none of
// sections 4 and 5).
// 30,000 -> 31,500 (Task 12, spec addendum 2026-12-14: the floating context is the template's `row` with the sentence's
// context words, its quiet motion, the floating examples' icon imports and `row`, section 10's context card grammar and the
// board example's context card; measured 30,797 bytes + 500, rounded up to the next 500). Its fix round 1 (any card with
// an icon row is `row`, never an own row or colour; the glyph plain, never `ai-*`): 30,960 bytes + 500, the same bucket.
// 31,500 -> 32,000 (Task 14, spec Addendum B 2026-12-14: the focused card's head row is the template's `HeadRow`, words
// only, its pill on its own line when it does not fit; the result card's words few; a control's label the copy's phrase;
// the examples shorter by their own head rows; measured 31,077 bytes + 500, rounded up to the next 500).
// 32,000 -> 33,500 (Task 15, spec Addendum B 2026-12-14 item 2: set-up opens on the input the copy names — a `set-up`
// section whose example types the named input into a `TextField` before the `CheckRows` tick, in an `omit: planner,
// hybrid` block; measured 32,676 bytes + 500, rounded up to the next 500). Its fix round 1 (the section's prose out: the
// recipe cell and the Movements row say it): 32,464 bytes + 500 -> 33,000.
const IONOS_LARGE_MAX_BYTES = 33000;
/** The boards' navy (MomentLayout's canvas): the only hex the rule may name. */
const IONOS_LARGE_CANVAS = '#0B2A63';
// Illustration movements (2026-12-11, Task 7): the sentence names the movement and its words before the labels (the
// moderator's LARGE-FORMAT line asks for exactly this one when the skills carry `shared/movements.md`).
const IONOS_LARGE_SENTENCE =
  'IONOS large moment (floating elements|main frame|phone frame|prompt): <focus> over <context> [with <result>]; ' +
  'the moment: <what acts> (AI|brand); movement: <id>; words: "<a / b>"; labels: <the copy\'s words, or none>.';
/** Each planner layout name and the `MomentLayout` prop it maps to. */
const IONOS_LARGE_LAYOUTS = [
  ['floating elements', 'layout="floating"'], ['main frame', 'layout="frame"'],
  ['phone frame', 'layout="phone"'], ['prompt', 'layout="prompt"'],
];
const IONOS_LARGE_BOARDS = ['765:6226', '765:6210'];
let largeBytes = null;
if (!existsSync(IONOS_LARGE_RULE)) {
  fail('k', `${rel(IONOS_LARGE_RULE)} is missing`);
} else {
  const text = readFileSync(IONOS_LARGE_RULE, 'utf8');
  largeBytes = Buffer.byteLength(text, 'utf8');
  if (!text.startsWith(`${IONOS_LARGE_FRONTMATTER}\n`)) {
    fail('k', `${rel(IONOS_LARGE_RULE)} does not open with exactly ${JSON.stringify(IONOS_LARGE_FRONTMATTER)}`);
  }
  const want = { styles: ['plain', 'opaque-embed'], small: false };
  if (JSON.stringify(ruleScope(text)) !== JSON.stringify(want)) {
    fail('k', `${rel(IONOS_LARGE_RULE)}'s scope is ${JSON.stringify(ruleScope(text))}, not ${JSON.stringify(want)}`);
  }
  for (const path of IONOS_LARGE_REPLACES) {
    if (!existsSync(join(SKILLS, ...path.split('/')))) fail('k', `${rel(IONOS_LARGE_RULE)} replaces ${path}, which does not exist`);
  }
  if (largeBytes > IONOS_LARGE_MAX_BYTES) fail('k', `${rel(IONOS_LARGE_RULE)} is ${largeBytes} bytes (budget: ${IONOS_LARGE_MAX_BYTES})`);
  for (const m of text.matchAll(HEX)) {
    if (m[0].toUpperCase() !== IONOS_LARGE_CANVAS) {
      fail('k', `${rel(IONOS_LARGE_RULE)}:${text.slice(0, m.index).split('\n').length} carries hex ${m[0]} (only the canvas ${IONOS_LARGE_CANVAS})`);
    }
  }
  const lines = text.split('\n');
  if (!lines.includes(IONOS_LARGE_SENTENCE)) {
    fail('k', `${rel(IONOS_LARGE_RULE)} lacks the IONOS large planner sentence verbatim, on a line of its own`);
  }
  const flat = text.replace(/\s+/g, ' ');
  for (const [name, prop] of IONOS_LARGE_LAYOUTS) {
    if (!flat.includes(`${name} → \`${prop}\``)) fail('k', `${rel(IONOS_LARGE_RULE)} does not map ${JSON.stringify(name)} to \`${prop}\` ("${name} → \`${prop}\`")`);
  }
  if (!text.includes('ai-badge-l-aus.png')) fail('k', `${rel(IONOS_LARGE_RULE)} does not name the large legs' ai-badge, ai-badge-l-aus.png`);
  if (/ai-badge-[ms]-aus/.test(text)) fail('k', `${rel(IONOS_LARGE_RULE)} names a small ai-badge (large legs ship ai-badge-l-aus)`);
  if (text.includes('illustration-pieces')) fail('k', `${rel(IONOS_LARGE_RULE)} names illustration-pieces.md (small only; never inlined here)`);
  // The examples: exactly the two boards, each a full large sentence; "result card" only as the ResultCard piece.
  const start = text.indexOf('Examples (the boards):');
  const listed = start < 0 ? [] : text.slice(start).split('\n').filter((l) => l.startsWith('- '));
  const nodes = listed.map((l) => l.match(/^- \*\*(\d+:\d+)\*\* \(/)?.[1] ?? null);
  if (JSON.stringify(nodes) !== JSON.stringify(IONOS_LARGE_BOARDS)) {
    fail('k', `${rel(IONOS_LARGE_RULE)}'s examples are ${JSON.stringify(nodes)}, not exactly the boards ${JSON.stringify(IONOS_LARGE_BOARDS)} ("- **<node>** (…)" lines after "Examples (the boards):")`);
  }
  for (const l of listed) {
    if (!l.includes('→ IONOS large moment (')) fail('k', `${rel(IONOS_LARGE_RULE)}: example ${JSON.stringify(l.slice(0, 40))} is not "→ IONOS large moment (…"`);
    const uses = l.match(/result card/gi)?.length ?? 0;
    const piece = l.match(/the result card "[^"]+" \/ "[^"]+"/g)?.length ?? 0;
    if (uses > piece) fail('k', `${rel(IONOS_LARGE_RULE)}: an example says "result card" for something other than the ResultCard piece (${JSON.stringify(l.slice(0, 40))}…)`);
  }
  if (!(listed[0] ?? '').includes('the result card "<the copy\'s count phrase>" / "<its second clause>"')) {
    fail('k', `${rel(IONOS_LARGE_RULE)}: 765:6226 does not show its result card as slots ("<the copy's count phrase>" / "<its second clause>")`);
  }
  // T12 F2: an example's quoted words are slots only, so the planner has nothing literal to copy.
  for (const l of listed) {
    for (const q of l.matchAll(/"([^"]*)"/g)) {
      if (!/^<[^<>]+>$/.test(q[1])) fail('k', `${rel(IONOS_LARGE_RULE)}: example ${JSON.stringify(l.slice(0, 40))}… quotes ${JSON.stringify(q[1])}, not a <…> slot`);
    }
  }
}

// ── (l): the shared movements rule ──────────────────────────────────────────
// Spec 2026-12-11 (illustration movements) §1/§5. Every low-fidelity illustration, every brand, small and large, shows
// ONE movement from a closed list; the planner names it (`movement: <id>`), codegen draws it. The moderator gates on
// this file, so its presence is the switch.
const MOVEMENTS_RULE = join(WIREFRAME_RULES, 'shared', 'movements.md');
const MOVEMENTS_FRONTMATTER = '---\nstyles: [plain]\nstage: false\n---';
// The controller's cap (Task 2); the rule aims at ≤ 10,000 so later wording keeps headroom.
// Task 10 (2026-12-11): 11,163 → 11,313 chars (the Stills table split from the Movements table, the Recipes' `*every
// movement*` row, the `omit:` marker lines; the Siblings section out). Same bucket: 12,000 stays. Each reader gets less:
// codegen one movement's rows and one class's recipe cell (~3k), the planner no stills, words contract, guardrails or
// recipes (~2.8k).
// 12,000 -> 12,500 (Task 15, spec Addendum B 2026-12-14 item 2: set-up opens on the input the copy names — its Movements
// row's start and words, its still, its IONOS small and large recipes; measured 11,802 chars + 500, rounded up to the next
// 500). Its fix round 1 (the typed value ≤ ~28 characters; with an input no result card): 11,851 chars, the same bucket.
const MOVEMENTS_MAX_CHARS = 12500;
/** The twelve movement ids, final (user 2026-12-11), in this order. */
const MOVEMENT_IDS = ['answer', 'find', 'write', 'set-up', 'spot', 'suggest', 'connect', 'gather', 'build', 'protect', 'grow', 'act'];
/** The canvas guardrails and the low-fidelity word limits, verbatim from the global constraints (a size squeeze must not
 *  cut a value unseen). */
const MOVEMENTS_REQUIRED = [
  'Large canvases: the moving part covers ≥ 40 % of the canvas width on wide canvases, ≥ 45 % of the height on tall ' +
    'ones; text ≥ 14px at 1× render size; at most three surfaces',
  'Small canvases: one surface plus at most two floating pieces; text ≥ 11px at 1×',
  'each element ≤ ~6 words; at most ~4 text rows per card',
];
/** The first column of the first table under `## <heading>` (header and separator rows skipped), each cell as written
 *  (compared against the backticked ids, so a bare or bold id fails). `null` when the heading is missing. */
function tableCells(text, heading) {
  const lines = text.split('\n');
  const start = lines.indexOf(`## ${heading}`);
  if (start < 0) return null;
  const next = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  const section = lines.slice(start + 1, next < 0 ? lines.length : next);
  const first = section.findIndex((l) => l.startsWith('|'));
  if (first < 0) return [];
  const rows = [];
  for (const l of section.slice(first)) {
    if (!l.startsWith('|')) break;
    rows.push(l);
  }
  return rows.slice(1).filter((r) => !/^\|[\s:|-]+$/.test(r.trim())).map((r) => r.split('|')[1].trim());
}
let movementsChars = null;
if (!existsSync(MOVEMENTS_RULE)) {
  fail('l', `${rel(MOVEMENTS_RULE)} is missing`);
} else {
  const text = readFileSync(MOVEMENTS_RULE, 'utf8');
  movementsChars = text.length;
  if (!text.startsWith(`${MOVEMENTS_FRONTMATTER}\n`)) {
    fail('l', `${rel(MOVEMENTS_RULE)} does not open with exactly ${JSON.stringify(MOVEMENTS_FRONTMATTER)}`);
  }
  const want = { styles: ['plain'], stage: false };
  if (JSON.stringify(ruleScope(text)) !== JSON.stringify(want)) {
    fail('l', `${rel(MOVEMENTS_RULE)}'s scope is ${JSON.stringify(ruleScope(text))}, not ${JSON.stringify(want)}`);
  }
  if (text.length > MOVEMENTS_MAX_CHARS) {
    fail('l', `${rel(MOVEMENTS_RULE)} is ${text.length} chars (cap: ${MOVEMENTS_MAX_CHARS})`);
  }
  for (const m of text.matchAll(HEX)) {
    fail('l', `${rel(MOVEMENTS_RULE)}:${text.slice(0, m.index).split('\n').length} carries hex ${m[0]} (a shared rule reaches every brand)`);
  }
  const wantCells = MOVEMENT_IDS.map((id) => `\`${id}\``);
  // Task 10: the Stills table (the end state per movement, codegen only) is keyed the same way; the Recipes table opens
  // with one `*every movement*` row (each class's reading of its column), which agent-svc keeps for every movement.
  for (const heading of ['Movements', 'Stills', 'Recipes']) {
    const all = tableCells(text, heading);
    const cells = heading === 'Recipes' && all?.[0] === '*every movement*' ? all.slice(1) : all;
    if (cells === null) fail('l', `${rel(MOVEMENTS_RULE)} lacks the heading "## ${heading}"`);
    else if (JSON.stringify(cells) !== JSON.stringify(wantCells)) {
      fail('l', `${rel(MOVEMENTS_RULE)}'s "## ${heading}" table's first column is ${JSON.stringify(cells)}, not the twelve movement ids, backticked, in order ${JSON.stringify(wantCells)}`);
    }
  }
  const flat = text.replace(/\s+/g, ' ');
  for (const needle of MOVEMENTS_REQUIRED) {
    if (!flat.includes(needle)) fail('l', `${rel(MOVEMENTS_RULE)} lacks the pinned limit ${JSON.stringify(needle)}`);
  }
}
// The small motion rule's "## Type test" table names each movement's technique (story / interaction / state), one row per
// id in the final order; the moderator's planner line mirrors it (its drift test reads this table).
if (existsSync(MOTION_RULE)) {
  const cells = tableCells(readFileSync(MOTION_RULE, 'utf8'), 'Type test');
  const wantCells = MOVEMENT_IDS.map((id) => `\`${id}\``);
  if (JSON.stringify(cells) !== JSON.stringify(wantCells)) {
    fail('l', `${rel(MOTION_RULE)}'s "## Type test" table's first column is ${JSON.stringify(cells)}, not the twelve movement ids, backticked, in order`);
  }
}
// IONOS large drops shared rules through its `replaces:` list; the movements rule must reach IONOS large too.
if (existsSync(IONOS_LARGE_RULE)) {
  const replaces = readFileSync(IONOS_LARGE_RULE, 'utf8').match(FM)?.[1].match(/^replaces:\s*\[(.*)\]\s*$/m)?.[1] ?? '';
  if (replaces.includes('shared/movements.md')) {
    fail('l', `${rel(IONOS_LARGE_RULE)}'s replaces: list drops uds-wireframe/rules/shared/movements.md (IONOS large draws the movements too)`);
  }
}

// ── report ──────────────────────────────────────────────────────────────────
if (VERBOSE) {
  console.log(`rule: ${ruleChars === null ? 'missing' : `${ruleChars} chars`}; motion rule: ${motionChars === null ? 'missing' : `${motionChars} chars`}; movements rule: ${movementsChars === null ? 'missing' : `${movementsChars} chars`}; scanned ${scanned} files (${markdown} .md) under ${rel(SKILLS)}`);
}
if (failures.length > 0) {
  for (const f of failures) console.log(f);
  console.log(`\n${failures.length} violation(s).`);
  process.exit(1);
}
console.log(`OK — (a)–(l) green: rule ${ruleChars} chars, motion rule ${motionChars} chars, movements rule ${movementsChars} chars, pieces rule ${piecesBytes === null ? 'absent' : `${piecesBytes} bytes`}, IONOS large rule ${largeBytes} bytes, device rules ${deviceBytes.join(', ')} (brands: ${BRANDS.join(', ')}), no hex; ${scanned} files under skills/ clean.`);
