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
 *   2. The field's contract: `illustrationImages`, the three places, the four aspects, `catalog:<slug>`, `generate`,
 *      the 300-character `shows` and `"people": true | false` (R69; the moderator's parse drops or cuts anything else, so
 *      the rule must not teach more).
 *   3. The caps and the restraint, verbatim (PLANNER_PHRASES): at most 3, at most 1 on a small canvas, most briefs need
 *      0 or 1, IONOS and STRATO only (other brands write no field), catalog first, no text, logos or claims in an
 *      image, the showroom persona, and the hybrid sentence: a contained photo is this field, never mode `hybrid` with
 *      `embedStyle: "inline-asset"` (spec §7.5: two routes for one photo would conflict).
 *   4. No hex; never `MomentLayout` (kept for stored runs only).
 *   5. Every IONOS layout or card it names (a component with a `// budgets` line in the templates README's contracts
 *      block) is one that takes a photo: its README contract carries `photo?` (ruling R51: the slots are `ShellPage`,
 *      `MobileSite`, the `Editor`'s page, `AiSuggestion`, `StatusCard`). A planner that asks for an image on a layout
 *      without a slot leaves codegen nowhere to put it, and agent-svc's generated-asset gate fails the render. Fix round 1
 *      (R57): the README, not layouts.md, is where the slots are read, since the rules never quote them (rule 11).
 *   Codegen rule `skills/uds-ui-core/rules/shared/illustration-images.md`:
 *   6. Its frontmatter is exactly `images: true` (the plan's one new scope key; agent-svc learns it in Task 10, and until
 *      then the file fails OPEN: deploy order agent-svc → moderator → skills).
 *   7. At most CODEGEN_MAX_CHARS characters (2,500: part2-rebase's aim; the plan allowed 3,000).
 *   8. Never `MomentLayout`; brand-value-free as every `shared/` rule (agent-svc's completeness test 3a): no hex, no quoted
 *      brand literal, no IONOS-only font name.
 *   9. The containment contract, verbatim (CODEGEN_PHRASES): the `IMAGE <n>` Brief line, `staticFile(`, `objectFit:
 *      'cover'`, never full-bleed, never the canvas, never larger than the product frame, the scrim sentence, the three
 *      places.
 *  10. It names each IONOS slot (IONOS_PHOTO_SLOTS) and each of them takes a photo in the README (rule 5's test), so a
 *      line never points at a prop that does not exist.
 *   Both, fix round 1 (2026-12-22):
 *  11. R57: the codegen rule alone documents the cards' and the Editor's `photo`. layouts.md's `AiSuggestion`,
 *      `StatusCard` and `Editor` sections and large-hybrid.md never name `photo`, so a run without images, and every photo
 *      hybrid, never sees those slots (the customer site's `photo` predates Task 7 and stays).
 *  12. R58: the planner rule states SMALL_PLANNER word for word: on a small canvas the one photo fills the image slot of
 *      the small moment's piece that has one (IONOS: the focused card of a key moment whose result is an image; STRATO's
 *      pieces have none), never the central object or a hybrid photo's place, and a layout without one gets none.
 *      Final review Minor 3 (2026-12-23): the codegen rule states SMALL_CODEGEN word for word instead (the one image goes
 *      in the focused `AiThinkingCard`'s `children`, contained in the card; never the central object, never a hybrid
 *      photo's place) and never says a layout gets no image (SMALL_DROP): the moderator forwards a small image only when
 *      the moment has that slot (STRATO's never), and agent-svc's generated-asset gate fails a render that leaves an
 *      `IMAGE` line out, so "no slot, no image" told codegen to do what the gate fails. That decision is the planner's.
 *  13. R65 (Task 8b fix round 1, 2026-12-22; it supersedes R59's builder-only sentence): the planner rule's catalog source is
 *      an offered `[photo]` only, never `[website]` (WEBSITE_SOURCE), and a `[website]` is never an entry, it stays in
 *      `assets` (WEBSITE_PLANNER); the codegen rule says a `[website]` file is never the customer site's `photo`
 *      (WEBSITE_CODEGEN).
 *  14. R69 (Task 9c, 2026-12-23): the planner rule says when `people` is true, word for word (PEOPLE_PLANNER): the
 *      moderator maps `false` to image-svc's `cast: 'none'` (no person, no showroom, no persona) and `true` to the run's
 *      showroom and persona; image-svc otherwise puts a person in every `scene` photo (8 of 9 Task 11 photos had one).
 *      Fix round 1: right after it, PEOPLE_PART (a hand or any part of a person counts), so a hands-only, back-of-head or
 *      partial shot is `true`: a `false` there sends `cast: 'none'` and image-svc drops the hands the `shows` asks for.
 *
 * Exit codes: 0 green, 1 violation, 2 cannot determine (a file missing: "read nothing" is never "clean").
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
const HYBRID_RULE = join(SKILLS, 'uds-wireframe', 'rules', 'ionos', 'large-hybrid.md');
const README = join(SKILLS, 'uds-ui-core', 'templates', 'product-pop-out', 'ionos', 'README.md');
const SHOWN = (f) => relative(dirname(SKILLS), f);
const VERBOSE = process.argv.includes('--verbose');

/** Rule 1 (R52: the planner prompt must not grow; the plan allowed 3,500). */
export const PLANNER_MAX_CHARS = 2500;
/** Rule 7 (part2-rebase: at most 2,500 where it can be, under the plan's 3,000; measured 2,353 at Task 7 fix round 1, 2,169 after
 *  final review Minor 3). */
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
/** Rules 5 and 10 (ruling R51): the IONOS large templates that take an illustration photo. */
export const IONOS_PHOTO_SLOTS = ['ShellPage', 'MobileSite', 'Editor', 'AiSuggestion', 'StatusCard'];
/** Rule 11 (R57): the layouts.md sections that quote a Task 7 slot's component, which never name `photo`. */
export const UNQUOTED_SLOT_SECTIONS = ['### `AiSuggestion` (highlight)', '### `StatusCard` (highlight)', '### `Editor`'];
/** Rule 12 (R58): the small canvas, word for word in the planner rule. */
export const SMALL_PLANNER = 'On a small canvas (both sides ≤ 512 px) the one image goes only in a piece with an image slot: on IONOS, the focused '
  + '`AiThinkingCard` of a key moment whose result is an image (its `children`: the photo, contained in the card); STRATO\'s '
  + 'highlight-moment pieces have none. Never the central object, never a hybrid photo\'s place; a layout with no such slot gets '
  + 'no image.';
/** Rule 12 (final review Minor 3): the small canvas, word for word in the codegen rule. */
export const SMALL_CODEGEN = 'On a small canvas (both sides ≤ 512 px) the one image goes in the focused `AiThinkingCard`\'s '
  + '`children` (contained in the card); never the central object, never a hybrid photo\'s place.';
/** Rule 12 (final review Minor 3): the planner's "no slot, no image" decision, never in the codegen rule. */
export const SMALL_DROP = /\bgets no image\b|\bno such slot\b/i;
/** Rule 13 (R65; R59 before it). */
export const WEBSITE_PLANNER = 'A `[website]` is never an entry; it stays in `assets`.';
/** Rule 13 (R65): a source line offering a `[website]` (the old "an offered `[photo]` or `[website]` slug"). */
export const WEBSITE_SOURCE = /`\[photo\]`\s+or\s+`\[website\]`|`\[website\]`\s+or\s+`\[photo\]`/;
/** Rule 2 (R69): the `people` key of the field's JSON shape. */
export const PEOPLE_KEY = '"people": true | false';
/** Rule 14 (R69): when `people` is true. */
export const PEOPLE_PLANNER = '`true` only when a person is in the photo';
/** Rule 14, fix round 1: what counts as a person, right after PEOPLE_PLANNER. */
export const PEOPLE_PART = '(a hand or any part counts)';
export const WEBSITE_CODEGEN = 'A catalog `[website]` file (a site screenshot) never goes into `ShellPage`\'s or `MobileSite`\'s `photo`.';
export const CODEGEN_FRONTMATTER = '---\nimages: true\n---\n';
const HEX = /#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b/;

/** The README contracts block's components (each closes with its `// budgets <Name>:` line) and those whose contract (the
 *  lines since the previous budgets line) carries `photo?`. */
export function readmeSlots(readme) {
  const names = new Set();
  const withPhoto = new Set();
  const start = readme.indexOf('<!-- app-frame contracts -->');
  if (start < 0) return { names, withPhoto };
  const block = readme.slice(start, readme.indexOf('```\n', readme.indexOf('```tsx', start) + 6));
  let chunk = [];
  for (const line of block.split('\n')) {
    const m = /^\/\/ budgets ([A-Z]\w*):/.exec(line);
    if (!m) { chunk.push(line); continue; }
    names.add(m[1]);
    if (/\bphoto\?/.test(chunk.join('\n'))) withPhoto.add(m[1]);
    chunk = [];
  }
  return { names, withPhoto };
}

/** Rule 11: a `photo` prop in a quote (`photo?`, `photo=`, `photo:`, or a shorthand key), not the word in prose. */
const PHOTO_PROP = /\bphoto(?:\?|=|:|\s*[,}])/;
/** Rule 11: every quote of a Task 7 slot in the rules a run without images reads. */
export function checkQuotes(layouts, hybrid) {
  const problems = [];
  for (const h of UNQUOTED_SLOT_SECTIONS) {
    const at = layouts.indexOf(`\n${h}\n`);
    if (at < 0) { problems.push(`layouts.md: the section "${h}" is missing`); continue; }
    const next = layouts.indexOf('\n### ', at + 1);
    if (PHOTO_PROP.test(layouts.slice(at, next < 0 ? undefined : next))) problems.push(`layouts.md "${h}": it names \`photo\` (R57: only the images-scoped codegen rule documents the slot)`);
  }
  if (PHOTO_PROP.test(hybrid)) problems.push('large-hybrid.md: it names `photo` (R57: a photo hybrid never sees the cards\' photo slot)');
  return problems;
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
  if (!text.includes(PEOPLE_KEY)) problems.push(`planner rule: the field's \`${PEOPLE_KEY}\` is missing (R69)`);
  const flat = text.replace(/\s+/g, ' ');
  for (const p of PLANNER_PHRASES) if (!flat.includes(p)) problems.push(`planner rule: "${p}" is missing`);
  if (HEX.test(text)) problems.push('planner rule: it carries a hex value');
  if (text.includes('MomentLayout')) problems.push('planner rule: it names `MomentLayout` (kept for stored runs only)');
  for (const n of slots.names) {
    if (new RegExp(`\\b${n}\\b`).test(text) && !slots.withPhoto.has(n)) {
      problems.push(`planner rule: it names the IONOS \`${n}\`, whose README contract takes no \`photo?\` (R51: only the slots take an image)`);
    }
  }
  if (!flat.includes(SMALL_PLANNER)) problems.push('planner rule: the small-canvas sentence (SMALL_PLANNER, R58) is missing or reworded');
  if (!flat.includes(WEBSITE_PLANNER)) problems.push('planner rule: the `[website]` sentence (R65: never an entry, it stays in `assets`) is missing');
  if (WEBSITE_SOURCE.test(flat)) problems.push('planner rule: the source offers a `[website]` (R65: an offered `[photo]` only)');
  if (!flat.includes(PEOPLE_PLANNER)) problems.push('planner rule: the `people` sentence (PEOPLE_PLANNER, R69: true only when a person is in the photo) is missing or reworded');
  else if (!flat.includes(`${PEOPLE_PLANNER} ${PEOPLE_PART}`)) problems.push('planner rule: the `people` sentence does not say a hand or any part of a person counts (PEOPLE_PART, R69 fix round 1)');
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
  for (const n of IONOS_PHOTO_SLOTS) {
    if (!body.includes(n)) problems.push(`codegen rule: the IONOS slot \`${n}\` is not named (R51)`);
    else if (!slots.withPhoto.has(n)) problems.push(`codegen rule: it places a photo on \`${n}\`, whose README contract takes no \`photo?\``);
  }
  if (!flat.includes(SMALL_CODEGEN)) problems.push('codegen rule: the small-canvas sentence (SMALL_CODEGEN, final review Minor 3) is missing or reworded');
  if (SMALL_DROP.test(flat)) problems.push('codegen rule: it says a layout gets no image (SMALL_DROP): the planner decides that; agent-svc\'s gate fails a render that leaves an `IMAGE` line out');
  if (!flat.includes(WEBSITE_CODEGEN)) problems.push('codegen rule: the `[website]` sentence (R59/R65) is missing');
  return problems;
}

// ---------------------------------------------------------------------------------------------------------- self-test

const OK_SLOTS = { names: new Set(['ShellPage', 'MobileSite', 'Editor', 'AiSuggestion', 'StatusCard', 'Console', 'Dashboard']),
  withPhoto: new Set(['ShellPage', 'MobileSite', 'Editor', 'AiSuggestion', 'StatusCard']) };
const OK_PLANNER = `# Illustration images

For IONOS and STRATO only; other brands write no field. \`"illustrationImages": [{ "place": "frame-hero" | "frame-inline" | "highlight", "aspect": "16:9" | "4:3" | "1:1" | "3:4", "source": "catalog:<slug>" | "generate", "shows": "…", ${PEOPLE_KEY} }]\`
Most briefs need 0 or 1. Caps: at most 3, at most 1 on a small canvas. Source: catalog first. Shows: at most 300 characters.
No text, logos or claims in an image. People: ${PEOPLE_PLANNER} ${PEOPLE_PART}; a person follows the showroom persona. IONOS large: \`layout: ShellPage\`, \`highlight: StatusCard\`.
A contained photo is this field, never mode \`hybrid\` with \`embedStyle: "inline-asset"\`.
${SMALL_PLANNER}
${WEBSITE_PLANNER}
`;
const OK_CODEGEN = `${CODEGEN_FRONTMATTER}
# Where each photo goes

Each \`IMAGE <n>\` line: \`staticFile('<slug>.<ext>')\`, \`objectFit: 'cover'\`; never full-bleed, never the canvas, never
larger than the product frame; words over a photo only with the template's scrim. \`frame-hero\`: ShellPage, MobileSite,
the Editor's \`site.photo\`; \`highlight\`: AiSuggestion, StatusCard; \`frame-inline\`: tiles.
${SMALL_CODEGEN}
${WEBSITE_CODEGEN}
`;

/** Each fixture: [name, which check, text, slots, the problem text it must raise]. */
const SELF_TEST = [
  ['planner: green', 'planner', OK_PLANNER, OK_SLOTS, null],
  ['codegen: green', 'codegen', OK_CODEGEN, OK_SLOTS, null],
  ['1 planner over its cap', 'planner', OK_PLANNER + 'x'.repeat(PLANNER_MAX_CHARS), OK_SLOTS, 'over the 2500 cap'],
  ['1 planner with a frontmatter', 'planner', `---\nimages: true\n---\n${OK_PLANNER}`, OK_SLOTS, 'opens with a frontmatter'],
  ['2 no illustrationImages', 'planner', OK_PLANNER.replaceAll('illustrationImages', 'images'), OK_SLOTS, 'never names the field'],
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
  ['5 planner names a layout without a slot', 'planner', OK_PLANNER.replace('`layout: ShellPage`', '`layout: Console`'), OK_SLOTS, '`Console`, whose README contract'],
  ['5 a slot lost its photo', 'planner', OK_PLANNER, { names: OK_SLOTS.names, withPhoto: new Set(['ShellPage']) }, '`StatusCard`, whose README contract'],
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
  ['10 a slot without its prop', 'codegen', OK_CODEGEN, { names: OK_SLOTS.names, withPhoto: new Set(['ShellPage', 'MobileSite', 'Editor', 'AiSuggestion']) }, '`StatusCard`, whose README contract'],
  ['12 planner small sentence reworded', 'planner', OK_PLANNER.replace('never a hybrid photo', 'not a hybrid photo'), OK_SLOTS, 'small-canvas sentence'],
  ['12 codegen small sentence missing', 'codegen', OK_CODEGEN.replace(SMALL_CODEGEN, 'Small: anywhere.'), OK_SLOTS, 'small-canvas sentence'],
  ['12 codegen carries the planner\'s sentence', 'codegen', OK_CODEGEN.replace(SMALL_CODEGEN, SMALL_PLANNER), OK_SLOTS, 'small-canvas sentence'],
  ['12 codegen says no slot, no image', 'codegen', `${OK_CODEGEN}A layout with no such slot gets no image.\n`, OK_SLOTS, 'gets no image'],
  ['12 planner carries the codegen sentence', 'planner', OK_PLANNER.replace(SMALL_PLANNER, SMALL_CODEGEN), OK_SLOTS, 'small-canvas sentence'],
  ['13 planner website sentence missing', 'planner', OK_PLANNER.replace(WEBSITE_PLANNER, ''), OK_SLOTS, '`[website]` sentence'],
  ['13 planner source offers a website', 'planner', OK_PLANNER.replace('Source: catalog first.', 'Source: catalog first, an offered `[photo]` or `[website]`.'), OK_SLOTS, 'the source offers a `[website]`'],
  ['13 codegen website sentence missing', 'codegen', OK_CODEGEN.replace(WEBSITE_CODEGEN, ''), OK_SLOTS, '`[website]` sentence'],
  ['2 no people key', 'planner', OK_PLANNER.replace(`, ${PEOPLE_KEY}`, ''), OK_SLOTS, '`"people": true | false` is missing'],
  ['14 people sentence reworded', 'planner', OK_PLANNER.replace(PEOPLE_PLANNER, '`true` when people are relevant'), OK_SLOTS, 'the `people` sentence'],
  ['14 people part missing', 'planner', OK_PLANNER.replace(` ${PEOPLE_PART}`, ''), OK_SLOTS, 'a hand or any part of a person counts'],
  ['14 people part moved away', 'planner', OK_PLANNER.replace(` ${PEOPLE_PART}`, '').replace('Most briefs', `${PEOPLE_PART} Most briefs`), OK_SLOTS, 'a hand or any part of a person counts'],
];
const LAYOUTS_OK = '# x\n\n### `Editor`\n\n```tsx\n<Editor site={{ name }} />\n```\n\n### `AiSuggestion` (highlight)\n\n```tsx\n<AiSuggestion label badgeSrc? />\n```\n\n### `StatusCard` (highlight)\n\n```tsx\n<StatusCard title badgeSrc? />\n```\n';
/** Rule 11's fixtures: [name, layouts.md, large-hybrid.md, the problem text it must raise]. */
const QUOTE_TEST = [
  ['11 green', LAYOUTS_OK, 'The photo is the canvas. <AiSuggestion label />', null],
  ['11 a card quotes its photo', LAYOUTS_OK.replace('<StatusCard title badgeSrc? />', '<StatusCard title badgeSrc? photo? />'), '', '"### `StatusCard` (highlight)": it names `photo`'],
  ['11 the Editor quotes its photo', LAYOUTS_OK.replace('site={{ name }}', 'site={{ name, photo? }}'), '', '"### `Editor`": it names `photo`'],
  ['11 large-hybrid.md quotes a photo', LAYOUTS_OK, '<AiSuggestion label photo? />', 'large-hybrid.md: it names `photo`'],
  ['11 a section missing', LAYOUTS_OK.replace('### `Editor`', '### `Editors`'), '', 'the section "### `Editor`" is missing'],
];
const README_FIXTURE = '# x\n\n<!-- app-frame contracts -->\n```tsx\n<CompactFrame size? />\n<Console width />\n// budgets Console: title ≤ 30\n'
  + '<ContainerShell areas={[\n  <ShellPage name photo? />,\n]} />\n// budgets ShellPage: name ≤ 28\n```\n\n```tsx\n<Late photo? />\n// budgets Late: x ≤ 1\n```\n';

function selfTest() {
  let failed = 0;
  for (const [name, which, text, slots, want] of SELF_TEST) {
    const got = (which === 'planner' ? checkPlanner : checkCodegen)(text, slots);
    const ok = want === null ? got.length === 0 : got.some((p) => p.includes(want));
    if (!ok) { failed += 1; console.error(`FIXTURE "${name}": expected ${want === null ? 'no problem' : `"${want}"`}, got: ${got.join(' | ') || 'nothing'}`); }
  }
  for (const [name, layouts, hybrid, want] of QUOTE_TEST) {
    const got = checkQuotes(layouts, hybrid);
    const ok = want === null ? got.length === 0 : got.some((p) => p.includes(want));
    if (!ok) { failed += 1; console.error(`FIXTURE "${name}": expected ${want === null ? 'no problem' : `"${want}"`}, got: ${got.join(' | ') || 'nothing'}`); }
  }
  // the contracts block only (a later ```tsx block is not a contract), each component's own lines
  const s = readmeSlots(README_FIXTURE);
  if ([...s.names].sort().join() !== 'Console,ShellPage' || [...s.withPhoto].join() !== 'ShellPage') { failed += 1; console.error('FIXTURE readmeSlots: read the contracts wrong'); }
  const total = SELF_TEST.length + QUOTE_TEST.length + 1;
  if (failed) { console.error(`SELF-TEST FAILED: ${failed} of ${total} fixtures`); process.exit(1); }
  console.log(`self-test OK — ${total} fixtures`);
  process.exit(0);
}
if (process.argv.includes('--self-test')) selfTest();

for (const f of [PLANNER_RULE, CODEGEN_RULE, LAYOUTS_RULE, HYBRID_RULE, README]) {
  if (!existsSync(f)) { console.error(`CANNOT DETERMINE: ${SHOWN(f)} does not exist`); process.exit(2); }
}
const slots = readmeSlots(readFileSync(README, 'utf8'));
if (slots.names.size === 0) { console.error(`CANNOT DETERMINE: no contract with a budgets line in ${SHOWN(README)}`); process.exit(2); }
const planner = readFileSync(PLANNER_RULE, 'utf8');
const codegen = readFileSync(CODEGEN_RULE, 'utf8');
const problems = [...checkPlanner(planner, slots), ...checkCodegen(codegen, slots),
  ...checkQuotes(readFileSync(LAYOUTS_RULE, 'utf8'), readFileSync(HYBRID_RULE, 'utf8'))];
if (problems.length) {
  for (const p of problems) console.error(`FAIL ${p}`);
  process.exit(1);
}
if (VERBOSE) {
  console.log(`${SHOWN(PLANNER_RULE)}: ${[...planner].length} characters (cap ${PLANNER_MAX_CHARS})`);
  console.log(`${SHOWN(CODEGEN_RULE)}: ${[...codegen].length} characters (cap ${CODEGEN_MAX_CHARS})`);
}
console.log(`OK — the planner rule (field, caps, IONOS and STRATO only, no hybrid inline-asset; ${[...planner].length} ≤ ${PLANNER_MAX_CHARS}) and the codegen rule (\`images: true\`, containment, the IONOS slots ${IONOS_PHOTO_SLOTS.join(', ')}; ${[...codegen].length} ≤ ${CODEGEN_MAX_CHARS}); the small-canvas and \`[website]\` sentences in both; no unimaged quote names a Task 7 slot`);
process.exit(0);
