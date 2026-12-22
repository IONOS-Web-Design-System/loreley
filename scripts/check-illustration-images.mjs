#!/usr/bin/env node
/**
 * Guard — the two illustration-images rules (UDS-286 part 2, spec 2026-12-17 §7): the planner's field and the codegen
 * placement, for IONOS and STRATO.
 *
 * WHY. A plain illustration may now show up to 3 real photos (catalog picks or generated). The planner writes them as the
 * plan field `illustrationImages` (the moderator parses and caps it, Task 8, and fetches or generates each, Task 9);
 * agent-svc prints one `IMAGE <n>` Brief line per photo and inlines the codegen rule by its `images: true` key (Task 10),
 * which says where each one goes. Both files are prompt bytes: the planner rule reaches every IONOS and STRATO planner
 * prompt (ruling R52: the moderator inlines it for those two brands only, and its presence is the planner-side switch),
 * the codegen rule every render with images. A frontmatter key agent-svc does not read fails OPEN (inlined on every
 * render), so the codegen file carries exactly the one key, and a slot a rule names must exist on the template.
 *
 * THE RULES:
 *   Planner rule `skills/uds-asset-moderator/rules/shared-illustration-images.md`:
 *   1. At most PLANNER_MAX_CHARS characters (R52: 2,500; the plan allowed 3,500), and no frontmatter (a planner rule
 *      takes no scope key: the moderator gates it by the brief's brand).
 *   2. The field's contract: `illustrationImages`, the three places, the four aspects, `catalog:<slug>`, `generate` and
 *      the 300-character `shows` (the moderator's parse drops or cuts anything else, so the rule must not teach more).
 *   3. The caps and the restraint, verbatim (PLANNER_PHRASES): at most 3, at most 1 on a small canvas, most briefs need
 *      0 or 1, IONOS and STRATO only (other brands write no field), catalog first, no text, logos or claims in an
 *      image, the showroom persona, and the hybrid sentence: a contained photo is this field, never mode `hybrid` with
 *      `embedStyle: "inline-asset"` (spec §7.5: two routes for one photo would conflict).
 *   4. No hex; never `MomentLayout` (kept for stored runs only).
 *   5. Every IONOS layout or card it names (a name of a `### ` section of `uds-wireframe/rules/ionos/layouts.md`) is one
 *      that takes a photo: its contract there carries `photo?` (ruling R51: the slots are `ShellPage`, `MobileSite`, the
 *      `Editor`'s page, `AiSuggestion`, `StatusCard`). A planner that asks for an image on a layout without a slot leaves
 *      codegen nowhere to put it, and agent-svc's generated-asset gate fails the render.
 *   Codegen rule `skills/uds-ui-core/rules/shared/illustration-images.md`:
 *   6. Its frontmatter is exactly `images: true` (the plan's one new scope key; agent-svc learns it in Task 10, and until
 *      then the file fails OPEN: deploy order agent-svc → moderator → skills).
 *   7. At most CODEGEN_MAX_CHARS characters (2,500: part2-rebase's aim; the plan allowed 3,000).
 *   8. Never `MomentLayout`; brand-value-free as every `shared/` rule (agent-svc's completeness test 3a): no hex, no quoted
 *      brand literal, no IONOS-only font name.
 *   9. The containment contract, verbatim (CODEGEN_PHRASES): the `IMAGE <n>` Brief line, `staticFile(`, `objectFit:
 *      'cover'`, never full-bleed, never the canvas, never larger than the product frame, the scrim sentence, the three
 *      places.
 *  10. It names each IONOS slot (IONOS_PHOTO_SLOTS) and each of them takes a photo in layouts.md (rule 5's test), so a
 *      line never points at a prop that does not exist.
 *
 * Exit codes: 0 green, 1 violation, 2 cannot determine (a rule or layouts.md missing: "read nothing" is never "clean").
 *
 * Usage:
 *   node scripts/check-illustration-images.mjs               # the tree (SKILLS_DIR=<dir> checks another tree)
 *   node scripts/check-illustration-images.mjs --self-test   # every rule above fails on its own fixture
 *   node scripts/check-illustration-images.mjs --verbose     # also prints the two rules' sizes
 */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS = process.env.SKILLS_DIR ?? join(ROOT, 'skills');
const PLANNER_RULE = join(SKILLS, 'uds-asset-moderator', 'rules', 'shared-illustration-images.md');
const CODEGEN_RULE = join(SKILLS, 'uds-ui-core', 'rules', 'shared', 'illustration-images.md');
const LAYOUTS_RULE = join(SKILLS, 'uds-wireframe', 'rules', 'ionos', 'layouts.md');
const SHOWN = (f) => relative(dirname(SKILLS), f);
const VERBOSE = process.argv.includes('--verbose');

/** Rule 1 (R52: the planner prompt must not grow; the plan allowed 3,500). */
export const PLANNER_MAX_CHARS = 2500;
/** Rule 7 (part2-rebase: at most 2,500 where it can be, under the plan's 3,000; measured 1,882 at Task 7). */
export const CODEGEN_MAX_CHARS = 2500;
export const PLACES = ['frame-hero', 'frame-inline', 'highlight'];
export const ASPECTS = ['16:9', '4:3', '1:1', '3:4'];
/** Rule 3: the planner rule's sentences the moderator's parse and the spec rely on. */
export const PLANNER_PHRASES = [
  'For IONOS and STRATO only; other brands write no field.',
  'Most briefs need 0 or 1.',
  'at most 3',
  'at most 1',
  'catalog first',
  'No text, logos or claims in an image',
  'showroom persona',
  'never mode `hybrid` with `embedStyle: "inline-asset"`',
];
/** Rule 9: the codegen rule's containment contract. */
export const CODEGEN_PHRASES = [
  '`IMAGE <n>`',
  'staticFile(',
  "objectFit: 'cover'",
  'never full-bleed',
  'never the canvas',
  'never larger than the product frame',
  'scrim',
];
/** Rules 5 and 10 (ruling R51): the IONOS large templates that take an illustration photo, and the layouts.md section
 *  that quotes each one's contract. */
export const IONOS_PHOTO_SLOTS = {
  ShellPage: '### `ShellPage`',
  MobileSite: '### `MobileSite` (highlight)',
  Editor: '### `Editor`',
  AiSuggestion: '### `AiSuggestion` (highlight)',
  StatusCard: '### `StatusCard` (highlight)',
};
export const CODEGEN_FRONTMATTER = '---\nimages: true\n---\n';
const HEX = /#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b/;

/** The names of layouts.md's `### ` sections (`### \`Name\`` or `### \`Name\` (highlight)`), and those whose ```tsx
 *  contract carries `photo?`. */
export function layoutsSlots(text) {
  const names = new Set();
  const withPhoto = new Set();
  const parts = text.split(/\n(?=### )/);
  for (const p of parts) {
    const m = /^### `([A-Z]\w*)`/.exec(p);
    if (!m) continue;
    names.add(m[1]);
    const code = [...p.matchAll(/```tsx\n([\s\S]*?)```/g)].map((c) => c[1]).join('\n');
    if (/\bphoto\?/.test(code)) withPhoto.add(m[1]);
  }
  return { names, withPhoto };
}

/** Every violation in the planner rule's `text`; `slots` from layoutsSlots. */
export function checkPlanner(text, slots) {
  const problems = [];
  const size = [...text].length;
  if (size > PLANNER_MAX_CHARS) problems.push(`planner rule: ${size} characters, over the ${PLANNER_MAX_CHARS} cap (R52)`);
  if (/^---\n/.test(text)) problems.push('planner rule: it opens with a frontmatter (a planner rule takes no scope key; the moderator gates it by brand)');
  if (!text.includes('"illustrationImages"') && !text.includes('`illustrationImages`')) problems.push('planner rule: it never names the field `illustrationImages`');
  for (const p of PLACES) if (!text.includes(`"${p}"`) && !text.includes(`\`${p}\``)) problems.push(`planner rule: the place "${p}" is missing`);
  for (const a of ASPECTS) if (!text.includes(`"${a}"`)) problems.push(`planner rule: the aspect "${a}" is missing`);
  if (!text.includes('catalog:<slug>')) problems.push('planner rule: the source `catalog:<slug>` is missing');
  if (!text.includes('"generate"')) problems.push('planner rule: the source "generate" is missing');
  if (!/\b300 characters\b/.test(text)) problems.push('planner rule: the 300-character cap of `shows` is missing');
  const flat = text.replace(/\s+/g, ' ');
  for (const p of PLANNER_PHRASES) if (!flat.includes(p)) problems.push(`planner rule: "${p}" is missing`);
  if (HEX.test(text)) problems.push('planner rule: it carries a hex value');
  if (text.includes('MomentLayout')) problems.push('planner rule: it names `MomentLayout` (kept for stored runs only)');
  for (const n of slots.names) {
    if (new RegExp(`\\b${n}\\b`).test(text) && !slots.withPhoto.has(n)) {
      problems.push(`planner rule: it names the IONOS \`${n}\`, whose contract in layouts.md takes no \`photo?\` (R51: only the slots take an image)`);
    }
  }
  return problems;
}

/** Every violation in the codegen rule's `text`; `slots` from layoutsSlots. */
export function checkCodegen(text, slots) {
  const problems = [];
  if (!text.startsWith(CODEGEN_FRONTMATTER)) {
    const fm = /^---\n([\s\S]*?)\n---\n/.exec(text);
    problems.push(`codegen rule: the frontmatter is ${fm ? `\`${fm[1].replace(/\n/g, '; ')}\`` : 'missing'}, not exactly \`images: true\` (any other key widens it or fails OPEN)`);
  }
  const size = [...text].length;
  if (size > CODEGEN_MAX_CHARS) problems.push(`codegen rule: ${size} characters, over the ${CODEGEN_MAX_CHARS} cap`);
  const body = text.replace(/^---\n[\s\S]*?\n---\n/, '');
  if (body.includes('MomentLayout')) problems.push('codegen rule: it names `MomentLayout` (kept for stored runs only)');
  if (HEX.test(body)) problems.push('codegen rule: it carries a hex value (a shared rule reaches every brand)');
  if (/ionos["']/i.test(body)) problems.push('codegen rule: it carries a quoted "ionos" brand literal (agent-svc 3a)');
  if (/overpass/i.test(body)) problems.push('codegen rule: it names the IONOS-only font Overpass (agent-svc 3a)');
  const flat = body.replace(/\s+/g, ' ');
  for (const p of CODEGEN_PHRASES) if (!flat.includes(p)) problems.push(`codegen rule: "${p}" is missing`);
  for (const p of PLACES) if (!body.includes(`\`${p}\``)) problems.push(`codegen rule: the place \`${p}\` is missing`);
  for (const n of Object.keys(IONOS_PHOTO_SLOTS)) {
    if (!body.includes(n)) problems.push(`codegen rule: the IONOS slot \`${n}\` is not named (R51)`);
    else if (!slots.withPhoto.has(n)) problems.push(`codegen rule: it places a photo on \`${n}\`, whose contract in layouts.md takes no \`photo?\``);
  }
  return problems;
}

// ---------------------------------------------------------------------------------------------------------- self-test

const OK_SLOTS = { names: new Set(['ShellPage', 'MobileSite', 'Editor', 'AiSuggestion', 'StatusCard', 'Console', 'Dashboard']),
  withPhoto: new Set(['ShellPage', 'MobileSite', 'Editor', 'AiSuggestion', 'StatusCard']) };
const OK_PLANNER = `# Illustration images

For IONOS and STRATO only; other brands write no field. \`"illustrationImages": [{ "place": "frame-hero" | "frame-inline" | "highlight", "aspect": "16:9" | "4:3" | "1:1" | "3:4", "source": "catalog:<slug>" | "generate", "shows": "…" }]\`
Most briefs need 0 or 1. Caps: at most 3, at most 1 on a small canvas. Source: catalog first. Shows: at most 300 characters.
No text, logos or claims in an image; a person follows the showroom persona. IONOS large: \`layout: ShellPage\`, \`highlight: StatusCard\`.
A contained photo is this field, never mode \`hybrid\` with \`embedStyle: "inline-asset"\`.
`;
const OK_CODEGEN = `${CODEGEN_FRONTMATTER}
# Where each photo goes

Each \`IMAGE <n>\` line: \`staticFile('<slug>.<ext>')\`, \`objectFit: 'cover'\`; never full-bleed, never the canvas, never
larger than the product frame; words over a photo only with the template's scrim. \`frame-hero\`: ShellPage, MobileSite,
the Editor's \`site.photo\`; \`highlight\`: AiSuggestion, StatusCard; \`frame-inline\`: tiles.
`;

/** Each fixture: [name, which check, text, slots, the problem text it must raise]. */
const SELF_TEST = [
  ['planner: green', 'planner', OK_PLANNER, OK_SLOTS, null],
  ['codegen: green', 'codegen', OK_CODEGEN, OK_SLOTS, null],
  ['1 planner over its cap', 'planner', OK_PLANNER + 'x'.repeat(PLANNER_MAX_CHARS), OK_SLOTS, 'over the 2500 cap'],
  ['1 planner with a frontmatter', 'planner', `---\nimages: true\n---\n${OK_PLANNER}`, OK_SLOTS, 'opens with a frontmatter'],
  ['2 no illustrationImages', 'planner', OK_PLANNER.replace('"illustrationImages"', '"images"'), OK_SLOTS, 'never names the field'],
  ['2 a place missing', 'planner', OK_PLANNER.replace('"frame-inline" | ', ''), OK_SLOTS, 'the place "frame-inline" is missing'],
  ['2 an aspect missing', 'planner', OK_PLANNER.replace(' | "3:4"', ''), OK_SLOTS, 'the aspect "3:4" is missing'],
  ['2 no catalog source', 'planner', OK_PLANNER.replace('"catalog:<slug>" | ', ''), OK_SLOTS, '`catalog:<slug>` is missing'],
  ['2 no generate', 'planner', OK_PLANNER.replace(' | "generate"', ''), OK_SLOTS, '"generate" is missing'],
  ['2 no 300 cap', 'planner', OK_PLANNER.replace('300 characters', 'short'), OK_SLOTS, '300-character cap'],
  ['3 no brand scope', 'planner', OK_PLANNER.replace('For IONOS and STRATO only; other brands write no field.', 'For every brand.'), OK_SLOTS, 'other brands write no field'],
  ['3 no restraint', 'planner', OK_PLANNER.replace('Most briefs need 0 or 1', 'Add images'), OK_SLOTS, 'Most briefs need 0 or 1.'],
  ['3 no small cap', 'planner', OK_PLANNER.replace('at most 1 on', 'one on'), OK_SLOTS, '"at most 1" is missing'],
  ['3 no hybrid sentence', 'planner', OK_PLANNER.replace('never mode `hybrid` with `embedStyle: "inline-asset"`', 'or a hybrid'), OK_SLOTS, 'never mode `hybrid`'],
  ['3 no persona', 'planner', OK_PLANNER.replace('showroom persona', 'brief'), OK_SLOTS, 'showroom persona'],
  ['4 planner hex', 'planner', `${OK_PLANNER}Tint #003D8F.\n`, OK_SLOTS, 'hex value'],
  ['4 planner MomentLayout', 'planner', `${OK_PLANNER}Or MomentLayout.\n`, OK_SLOTS, 'MomentLayout'],
  ['5 planner names a layout without a slot', 'planner', OK_PLANNER.replace('`layout: ShellPage`', '`layout: Console`'), OK_SLOTS, '`Console`, whose contract'],
  ['5 a slot lost its photo', 'planner', OK_PLANNER, { names: OK_SLOTS.names, withPhoto: new Set(['ShellPage']) }, '`StatusCard`, whose contract'],
  ['6 codegen without frontmatter', 'codegen', OK_CODEGEN.replace(CODEGEN_FRONTMATTER, ''), OK_SLOTS, 'not exactly `images: true`'],
  ['6 codegen with another key', 'codegen', OK_CODEGEN.replace('images: true\n', 'images: true\nsmall: false\n'), OK_SLOTS, 'not exactly `images: true`'],
  ['7 codegen over its cap', 'codegen', OK_CODEGEN + 'x'.repeat(CODEGEN_MAX_CHARS), OK_SLOTS, 'over the 2500 cap'],
  ['8 codegen MomentLayout', 'codegen', `${OK_CODEGEN}Or MomentLayout.\n`, OK_SLOTS, 'MomentLayout'],
  ['8 codegen hex', 'codegen', `${OK_CODEGEN}On #FFF.\n`, OK_SLOTS, 'hex value'],
  ['8 codegen brand literal', 'codegen', `${OK_CODEGEN}data-brand="ionos"\n`, OK_SLOTS, 'brand literal'],
  ['8 codegen font', 'codegen', `${OK_CODEGEN}In Overpass.\n`, OK_SLOTS, 'Overpass'],
  ['9 no cover', 'codegen', OK_CODEGEN.replace("objectFit: 'cover'", 'contain'), OK_SLOTS, "objectFit: 'cover'"],
  ['9 no full-bleed ban', 'codegen', OK_CODEGEN.replace('never full-bleed', 'full-bleed'), OK_SLOTS, 'never full-bleed'],
  ['9 no canvas ban', 'codegen', OK_CODEGEN.replace('never the canvas', 'the canvas'), OK_SLOTS, 'never the canvas'],
  ['9 no size ban', 'codegen', OK_CODEGEN.replace('never\nlarger than the product frame', 'large'), OK_SLOTS, 'never larger than the product frame'],
  ['9 no scrim', 'codegen', OK_CODEGEN.replace('scrim', 'veil'), OK_SLOTS, '"scrim" is missing'],
  ['9 no IMAGE line', 'codegen', OK_CODEGEN.replace('`IMAGE <n>`', 'image'), OK_SLOTS, '`IMAGE <n>`'],
  ['9 a place missing', 'codegen', OK_CODEGEN.replace('`frame-inline`', 'inline'), OK_SLOTS, '`frame-inline` is missing'],
  ['10 a slot not named', 'codegen', OK_CODEGEN.replace('AiSuggestion, ', ''), OK_SLOTS, '`AiSuggestion` is not named'],
  ['10 a slot without its prop', 'codegen', OK_CODEGEN, { names: OK_SLOTS.names, withPhoto: new Set(['ShellPage', 'MobileSite', 'Editor', 'AiSuggestion']) }, '`StatusCard`, whose contract'],
];
const LAYOUTS_FIXTURE = '# x\n\n### `ShellPage`\n\n```tsx\n<ShellPage name photo? />\n```\n\n### `Console`\n\n```tsx\n<Console width />\n```\n';

function selfTest() {
  let failed = 0;
  for (const [name, which, text, slots, want] of SELF_TEST) {
    const got = (which === 'planner' ? checkPlanner : checkCodegen)(text, slots);
    const ok = want === null ? got.length === 0 : got.some((p) => p.includes(want));
    if (!ok) { failed += 1; console.error(`FIXTURE "${name}": expected ${want === null ? 'no problem' : `"${want}"`}, got: ${got.join(' | ') || 'nothing'}`); }
  }
  const s = layoutsSlots(LAYOUTS_FIXTURE);
  if ([...s.names].sort().join() !== 'Console,ShellPage' || [...s.withPhoto].join() !== 'ShellPage') { failed += 1; console.error('FIXTURE layoutsSlots: read the sections wrong'); }
  const total = SELF_TEST.length + 1;
  if (failed) { console.error(`SELF-TEST FAILED: ${failed} of ${total} fixtures`); process.exit(1); }
  console.log(`self-test OK — ${total} fixtures`);
  process.exit(0);
}
if (process.argv.includes('--self-test')) selfTest();

for (const f of [PLANNER_RULE, CODEGEN_RULE, LAYOUTS_RULE]) {
  if (!existsSync(f)) { console.error(`CANNOT DETERMINE: ${SHOWN(f)} does not exist`); process.exit(2); }
}
const slots = layoutsSlots(readFileSync(LAYOUTS_RULE, 'utf8'));
if (slots.names.size === 0) { console.error(`CANNOT DETERMINE: no \`### \` section in ${SHOWN(LAYOUTS_RULE)}`); process.exit(2); }
const planner = readFileSync(PLANNER_RULE, 'utf8');
const codegen = readFileSync(CODEGEN_RULE, 'utf8');
const problems = [...checkPlanner(planner, slots), ...checkCodegen(codegen, slots)];
if (problems.length) {
  for (const p of problems) console.error(`FAIL ${p}`);
  process.exit(1);
}
if (VERBOSE) {
  console.log(`${SHOWN(PLANNER_RULE)}: ${[...planner].length} characters (cap ${PLANNER_MAX_CHARS})`);
  console.log(`${SHOWN(CODEGEN_RULE)}: ${[...codegen].length} characters (cap ${CODEGEN_MAX_CHARS})`);
}
console.log(`OK — the planner rule (field, caps, IONOS and STRATO only, no hybrid inline-asset; ${[...planner].length} ≤ ${PLANNER_MAX_CHARS}) and the codegen rule (\`images: true\`, containment, the IONOS slots ${Object.keys(IONOS_PHOTO_SLOTS).join(', ')}; ${[...codegen].length} ≤ ${CODEGEN_MAX_CHARS})`);
process.exit(0);
