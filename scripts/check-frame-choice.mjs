#!/usr/bin/env node
/**
 * Guard — the IONOS large frame-choice rule `skills/uds-wireframe/rules/ionos/frame-choice.md` keeps its scope, its
 * size, its order and its template names; the texts agent-svc cuts on the reset's renders still occur once (rule 6); and
 * the IONOS large photo-hybrid rule `skills/uds-wireframe/rules/ionos/large-hybrid.md` keeps its scope, its size and the
 * backdrop contract the generated-asset gate checks (rule 8).
 *
 * WHY. 2026-12-17 (UDS-286): IONOS large low-fidelity illustrations draw the pre-12-07 product frame again, and this rule
 * picks the frame's template: `ContainerShell` for a customer's website, hosting and the other non-AI products,
 * `AppWindow` for an AI-related product or a dashboard view (the user's ruling). The file's presence is the switch for
 * agent-svc's and the moderator's IONOS large lines (they yield to it), and agent-svc inlines it by its frontmatter alone.
 *
 * THE RULES:
 *   1. The frontmatter is exactly `small: false`, `styles: [plain]`, `stage: false`, `requires: [templates]` (ledger R1:
 *      IONOS large plain renders; ruling R19 i, 2026-12-18: never an opaque-embed hybrid, which keeps floating cards over
 *      its photo as prod does; never a small canvas, a stage leg, a composite or a workspace without the templates), and
 *      `replaces: [...]` with exactly the eight pre-12-07 rules of `REPLACES` (prompt diet set A, Task 6b, 2026-12-18:
 *      agent-svc leaves them out of the renders this rule reaches; `replaces` is no scope key). A missing key widens the
 *      scope, and agent-svc's `ruleScope` ignores a key it does not know (fails OPEN), so no other line either.
 *   2. At most 8,500 characters, examples included (the plan's 6,000 budget, raised by ruling R12 to 6,500; prompt diet
 *      set A: the essentials of the eight rules it replaces, about +1.8k).
 *   3. Every template it names exists in `skills/uds-ui-core/templates/product-pop-out/ionos/` (or, for the shipped
 *      `PromptWindow`, `product-pop-out/`): a backticked PascalCase name in the prose, a JSX tag in a ```tsx example
 *      (comments aside) and a `./uds/ionos/<Name>` path are each a file there or a name one of its modules exports. `Kit*`
 *      and remotion's `AbsoluteFill` / `Img` are not templates.
 *   4. It never names `MomentLayout` (kept for stored runs only; the services gate that path on the removed
 *      large-format.md).
 *   5. The four frame-choice cases keep their key phrases, "customer's website", "AI-related", "dashboard" and
 *      "Hosting", and the user's order: the customer's website before AI-related before Hosting (the first match wins,
 *      so an AI website builder gets the shell).
 *
 *   6. Every text agent-svc cuts from the inlined rules on an IONOS large render of the reset (`IONOS_LARGE_RESET_CUTS`
 *      in agent-svc `src/agents/prompt.ts`; Task 6a, ruling R18) occurs exactly once in its file. agent-svc matches these
 *      texts literally and, on a miss, logs and leaves the rule as written, so a reworded sentence would silently bring
 *      back the light canvas or the imageSlug-built photo name. Change a text here and there together. Ruling R28 (Task
 *      6b): the cuts in the files frame-choice.md, large-hybrid.md (and, Task 6f, large-brand.md) replace stay; those rules
 *      need the run's templates, and a render whose templates failed carries the files again. Ruling R31 (Task 6b fix round 1): large-hybrid.md's
 *      two frame paragraphs are cuts too, one per embed-style family, so each must occur exactly once.
 *   7. No IONOS-large-only rule names a file the reset replaces on its renders (a backticked `<name>.md` that one of
 *      those `replaces` labels ends with): the prompt that carries the rule never carries that file. Task 6f: the
 *      plain rules (frame-choice.md, layouts.md) against frame-choice.md's and large-brand.md's lists, large-hybrid.md
 *      against its own and large-brand.md's, large-brand.md (plain and hybrid) against all three. A rule that holds
 *      against large-brand.md's list holds without it too (the tree without large-brand.md replaces less).
 *   8. `large-hybrid.md` (prompt diet set A, H1): its frontmatter is exactly `LARGE_HYBRID_FRONTMATTER` (`small: false`,
 *      `styles: [opaque-embed]`, `stage: false`, `requires: [templates]`, and `replaces:` the seven rules of
 *      `LARGE_HYBRID_REPLACES`); at most `LARGE_HYBRID_MAX_CHARS`; every template it names exists (rule 3); it never
 *      names `MomentLayout`; and, because it replaces `image-backdrop.md`, it states the backdrop contract the
 *      generated-asset gate checks: the photo by its literal file name, `staticFile('<…>.png')`, cover-fit
 *      (`objectFit: 'cover'`), the whole canvas on a full-bleed hybrid, and never a name built from `imageSlug`. Task 6h
 *      (2026-12-21): it also replaces floating-card.md and placeholder-bars.md, and names the shipped pieces its floating
 *      panels are (`HYBRID_PIECES`: AiSuggestion, StatusCard, PromptWindow, ChatBubble), says they are "never a skeleton
 *      bar" and states the AI cards' badge clause (R37); its card contracts are the README's (the templates' test); fix
 *      round 1: its PromptWindow is a root child (`HYBRID_PROMPT_ROOT`), as agent-svc's IONOS STYLE line says.
 *   9. `layouts.md` (Task 6d, 2026-12-18: the app-frame layouts' contracts): its frontmatter is exactly
 *      `LAYOUTS_FRONTMATTER` (frame-choice.md's scope, no `replaces`: it rides on frame-choice.md's renders and agent-svc
 *      leaves it out with frame-choice.md); at most `LAYOUTS_MAX_CHARS`; its `### ` sections are exactly `LAYOUTS_SECTIONS`
 *      in that order, each heading as agent-svc's slicer reads it (`### No layout named`, the index a render without a
 *      layout keeps; `### \`<Layout>\``; `### \`<Card>\` (highlight)`), no `#`/`##` heading after the first section (a
 *      slice keeps the text before the first section only); each card states its height (`CompactFrame` needs it); every
 *      template it names exists (rule 3); never `MomentLayout`; never a file frame-choice.md replaces (rule 7). Task 6h:
 *      each layout's and card's section carries its budgets line (`// budgets <Name>: …`, the README's contract quoted as
 *      Task 6g left it; the templates' layoutsRuleContracts test holds the quote verbatim), and a card states no height
 *      (Task 6g: `CompactFrame` places a shipped card by its own box).
 *  10. `large-brand.md` (prompt diet set B, Task 6f, 2026-12-21: the IONOS large brand digest the user adopted after the
 *      Task 6e comparison): its frontmatter is exactly `LARGE_BRAND_FRONTMATTER` (`small: false`, `styles: [plain,
 *      opaque-embed]`, `stage: false`, `requires: [templates]`, and `replaces:` the eight rules of `LARGE_BRAND_REPLACES`:
 *      the five uds-style-guide IONOS rules, ionos/composition.md, ionos/asset-integration.md and shared/surface-theme.md);
 *      at most `LARGE_BRAND_MAX_CHARS`; never `MomentLayout`; never a file the reset replaces (rule 7); Task 6h fix round 1
 *      (ruling R47): its canvas sentence says `LARGE_BRAND_CANVAS` (the photo is the canvas on background-full only). It names no
 *      template (its `ThemeProvider` and `Kit*` are the kit's), so rule 3 does not read it. agent-svc inlines it, and
 *      applies its `replaces`, only on the reset's release (frame-choice.md with its templates), as the other three.
 *  11. The small window is the Console's alone (Task 6f): a `<CompactFrame>` in frame-choice.md's examples sets no `size`
 *      (M is the default; Task 6e: codegen copied the Console example's `size={height < 600 ? 'S' : 'M'}` onto other
 *      layouts), and in layouts.md only the `Console` section names size S, as "size S on a canvas under 600 px high".
 *      Task 6h (the 6f review): an example's `<CompactFrame …>` is read whole (`tagAttributes`: a `size=` after
 *      `highlight={{ … }}` counts), and the index and the card sections are read too.
 *  12. The layouts path's agreements (Task 6h, after the Task 6e run): codegen's word rule (`BUDGET_CLAUSE`: within each
 *      prop's budget, the brief's words shortened to fit) is stated once, in layouts.md's head (a slice keeps it), never in
 *      frame-choice.md; frame-choice.md's order says an AI product's screen is never the `Console` and layouts.md's index
 *      lists the Console as a non-AI product's (the two cannot disagree); frame-choice.md says the highlight, a
 *      `PromptWindow` too, is `CompactFrame`'s; neither names a catalog site (the customer's site is `ShellPage`, from the
 *      brief); frame-choice.md names no 600 px threshold (the Console's section alone does).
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
const LAYOUTS_RULE = join(SKILLS, 'uds-wireframe', 'rules', 'ionos', 'layouts.md');
const HYBRID_RULE = join(SKILLS, 'uds-wireframe', 'rules', 'ionos', 'large-hybrid.md');
const BRAND_RULE = join(SKILLS, 'uds-wireframe', 'rules', 'ionos', 'large-brand.md');
const TEMPLATES = join(SKILLS, 'uds-ui-core', 'templates', 'product-pop-out', 'ionos');
const SHARED_TEMPLATES = dirname(TEMPLATES);
const SHOWN = (f) => relative(dirname(SKILLS), f);
const VERBOSE = process.argv.includes('--verbose');

/**
 * Rule 1: the pre-12-07 rules frame-choice.md replaces on its renders (prompt diet set A, Task 6b, cuts A1a-A1g and A3),
 * as agent-svc's inlined-rule header prints them (`<slug>/rules/<label>`). Ruling R29 (Task 6d): floating-card.md and
 * placeholder-bars.md too: the app-frame layouts and their fixed highlight cards supersede them (the user wants no skeleton
 * bars), and frame-choice.md states the one chrome sentence a free composition still needs. agent-svc drops this list (and
 * the rule) when the skills lack ContainerShell or the layouts' templates (ledger R16), so a partial sync keeps today's
 * prompt.
 */
export const REPLACES = [
  'uds-ui-core/rules/ionos/product-frame-color.md',
  'uds-ui-core/rules/shared/frame-anatomy.md',
  'uds-ui-core/rules/shared/wide-format.md',
  'uds-wireframe/rules/shared/constrained-viewport.md',
  'uds-wireframe/rules/shared/demonstration-frame.md',
  'uds-wireframe/rules/shared/connector-line.md',
  'uds-wireframe/rules/ionos/feature-pop-out.md',
  'uds-wireframe/rules/ionos/ai-animations.md',
  'uds-wireframe/rules/shared/floating-card.md',
  'uds-wireframe/rules/shared/placeholder-bars.md',
];
export const FRONTMATTER = ['small: false', 'styles: [plain]', 'stage: false', 'requires: [templates]', `replaces: [${REPLACES.join(', ')}]`];
/** The plan's 6,000 budget, raised to 6,500 by ruling R12 (fix round 1: per-shape geometry, template precedence), then to
 *  8,500 by the prompt diet's set A (Task 6b: the essentials of the eight rules in REPLACES move in, about +1.8k). */
export const MAX_CHARS = 8500;
/** Rule 8: what large-hybrid.md replaces on an IONOS large opaque-embed hybrid (set A, H1): the frame rules (the photo is
 *  the one frame, no window or shell) and the IONOS image-backdrop note, whose backdrop contract it states itself. */
export const LARGE_HYBRID_REPLACES = [
  'uds-ui-core/rules/ionos/product-frame-color.md',
  'uds-ui-core/rules/shared/frame-anatomy.md',
  'uds-ui-core/rules/shared/wide-format.md',
  'uds-wireframe/rules/shared/constrained-viewport.md',
  'uds-wireframe/rules/shared/demonstration-frame.md',
  'uds-wireframe/rules/ionos/feature-pop-out.md',
  'uds-ui-core/rules/ionos/image-backdrop.md',
  // Task 6h (2026-12-21; 6e: all 4 hybrid renders drew grey bars, 3 of 4 hand-built the floating prompt at attempt 0): the
  // floating panels are the shipped cards with the brief's words, so the hand-built chrome and the skeleton bars go.
  'uds-wireframe/rules/shared/floating-card.md',
  'uds-wireframe/rules/shared/placeholder-bars.md',
];
export const LARGE_HYBRID_FRONTMATTER = ['small: false', 'styles: [opaque-embed]', 'stage: false', 'requires: [templates]', `replaces: [${LARGE_HYBRID_REPLACES.join(', ')}]`];
/** Rule 8: the draft's 1,229 characters plus the generated-asset backdrop contract, with headroom. Task 6h: plus the
 *  shipped cards' contracts and budgets, the prompt, chat and panel sentences that replace floating-card.md (8.4k) and
 *  placeholder-bars.md (3.6k). */
export const LARGE_HYBRID_MAX_CHARS = 3400;
/** Rule 8 (Task 6h): the shipped pieces a photo hybrid's floating panels are, each named, and the bars they never are. */
export const HYBRID_PIECES = ['AiSuggestion', 'StatusCard', 'PromptWindow', 'ChatBubble'];
export const HYBRID_NO_BARS = 'never a skeleton bar';
/** Rule 8 (Task 6h fix round 1): the hybrid's PromptWindow is what agent-svc's IONOS STYLE MUST line makes it, a root child
 *  placed by its own `left` / `bottom` that animates only its bottom and a promptText slice, never in a placing `div`. */
export const HYBRID_PROMPT_ROOT = 'the shipped `PromptWindow`, a root child placed by its own `left` and `bottom`';
/** Rule 8 (Task 6j; 6i: hyb-devlocal hand-built its AI result as a KitCard with tabs, a field and buttons, as
 *  embed-image-backdrop-full.md's primary card): an AI result is the `AiSuggestion` as the embed rule's card or panel. */
export const HYBRID_AI_RESULT = "as the embed rule's card or panel, never a panel of kit parts (`KitCard`, tabs, toggles, fields)";
/** Rule 10 (Task 6h fix round 1, ruling R47): large-brand.md's canvas sentence on the photo hybrids: the photo is the canvas
 *  on `background-full` only; the other styles keep the photo in a slot or card, on the TRANSPARENT-READY line's colour. */
export const LARGE_BRAND_CANVAS = 'on a `background-full` hybrid the photo is the canvas; otherwise the TRANSPARENT-READY line\'s colour';
/** Rule 10 (prompt diet set B, Task 6f): what large-brand.md replaces on the reset's renders, plain and hybrid: the five
 *  uds-style-guide IONOS rules (its Colour, Type, AI and Icons sections, B1) and the IONOS composition, asset-integration
 *  and shared surface-theme rules (its Assets and Setup sections, B2). None is in frame-choice.md's or large-hybrid.md's
 *  list. agent-svc drops this list (and the rule) with the other three on a partial sync (ledger R16). */
export const LARGE_BRAND_REPLACES = [
  'uds-style-guide/rules/ionos-ai-features.md',
  'uds-style-guide/rules/ionos-assets.md',
  'uds-style-guide/rules/ionos-color-palette.md',
  'uds-style-guide/rules/ionos-identity-principles.md',
  'uds-style-guide/rules/ionos-typography.md',
  'uds-ui-core/rules/ionos/composition.md',
  'uds-ui-core/rules/ionos/asset-integration.md',
  'uds-ui-core/rules/shared/surface-theme.md',
];
export const LARGE_BRAND_FRONTMATTER = ['small: false', 'styles: [plain, opaque-embed]', 'stage: false', 'requires: [templates]', `replaces: [${LARGE_BRAND_REPLACES.join(', ')}]`];
/** Rule 10: the draft ARM B ran (3,473 characters) with headroom. */
export const LARGE_BRAND_MAX_CHARS = 3700;
/** Rule 7 (Task 6f): what the reset replaces on the renders each IONOS-large-only rule reaches. */
const PLAIN_REPLACED = [...REPLACES, ...LARGE_BRAND_REPLACES];
const HYBRID_REPLACED = [...LARGE_HYBRID_REPLACES, ...LARGE_BRAND_REPLACES];
const BRAND_REPLACED = [...new Set([...REPLACES, ...LARGE_HYBRID_REPLACES, ...LARGE_BRAND_REPLACES])];
/** Rule 11 (Task 6f): the one layout whose section names the small window, and how. */
export const SMALL_WINDOW_LAYOUT = 'Console';
export const SMALL_WINDOW_CLAUSE = 'size S on a canvas under 600 px high';
/** Rule 12 (Task 6h): the layouts path's agreements. `BUDGET_CLAUSE`: codegen's word rule, once, in the layouts rule's head
 *  (every render keeps it; a slice keeps no other section's). `FC_AI_CONSOLE` / `CONSOLE_INDEX`: the Console is a non-AI
 *  product's, in frame-choice.md's order and in the layout list alike (6e: an AI product's hosting and compliance claims got
 *  the Console, the list beating the order). `FC_PROMPT_HIGHLIGHT`: with a named layout the highlight, a PromptWindow too,
 *  is CompactFrame's (6e: one sat outside it). `CATALOG`: the customer's site is ShellPage, from the brief, never a catalog
 *  screenshot (6e: all 4 customer-site runs). `THRESHOLD`: no canvas-size cue outside the Console's section (the 6f review). */
export const BUDGET_CLAUSE = "within its prop's budget";
export const FC_AI_CONSOLE = "an AI product's screen is never the `Console`";
export const CONSOLE_INDEX = '- `Console`: a non-AI';
export const FC_PROMPT_HIGHLIGHT = "the highlight, a `PromptWindow` included, is always `CompactFrame`'s `highlight`";
const CATALOG = /catalog site|catalog screenshot/i;
const THRESHOLD = /\b600\b/;
export const PHRASES = ["customer's website", 'AI-related', 'dashboard', 'Hosting'];
/** Rule 9: the app-frame layouts rule's scope, frame-choice.md's without `replaces` (Task 6d). */
export const LAYOUTS_FRONTMATTER = ['small: false', 'styles: [plain]', 'stage: false', 'requires: [templates]'];
/** Rule 9: the index section a render that names no layout keeps (agent-svc's fallback), the layouts (the moderator's
 *  planner names one of them as `layout:`) and the highlight cards (`highlight:`), in this order; agent-svc keeps the
 *  index, or the named layout's section and the named card's. */
export const LAYOUTS_INDEX = 'No layout named';
export const LAYOUT_NAMES = ['Conversation', 'MasterDetail', 'Setup', 'Editor', 'Calendar', 'Console', 'Dashboard', 'DomainSearch', 'ShellPage'];
export const HIGHLIGHT_NAMES = ['AiSuggestion', 'IncomingCall', 'StatusCard', 'ControlCard', 'DomainCard', 'MobileSite'];
export const LAYOUTS_SECTIONS = [`### ${LAYOUTS_INDEX}`, ...LAYOUT_NAMES.map((n) => `### \`${n}\``), ...HIGHLIGHT_NAMES.map((n) => `### \`${n}\` (highlight)`)];
/** Rule 9: the rule (9,303 characters at Task 6d with R37's badge clauses) with headroom; a render carries its head and two sections.
 *  Task 6h: 12,368 with the README's contracts as Task 6g left them (each section's budgets line and counts) and codegen's
 *  word rule in the head. */
export const LAYOUTS_MAX_CHARS = 13000;
/** Rule 9: Task 6d's card heights. Task 6g: `CompactFrame` places a shipped card (and the mobile page) by its own box, so a
 *  section states none (6d's table was wrong for two cards). */
const CARD_HEIGHT = /Height ≈ \d+|round\(width × 844 \/ 390\)/;
/** Rule 9, ruling R37 (Task 6d): the AI cards (their contract takes `badgeSrc`) each state how the KI badge the moderator
 *  ships for them is placed, in their own section: a render inlines one card's section only. */
export const AI_BADGE_CARDS = ['AiSuggestion', 'IncomingCall', 'StatusCard'];
export const AI_BADGE_CLAUSE = "`badgeSrc={staticFile('ai-badge-m-aus.png')}` only when the Brand elements list `ai-badge-m-aus`";
/**
 * Rule 6: the texts agent-svc cuts on an IONOS large render of the reset, each with its file (under skills/) and why.
 * The ONE list on this side; it mirrors `IONOS_LARGE_RESET_CUTS` in agent-svc `src/agents/prompt.ts` (same texts, same
 * order). The files stay whole because they also reach IONOS small, STRATO and high fidelity, whose prompts do not change.
 * Ruling R28 (Task 6b): the cuts in product-frame-color.md, frame-anatomy.md and constrained-viewport.md stay although
 * frame-choice.md and large-hybrid.md replace those files on the reset's usual renders (agent-svc checks a cut only against a
 * rule it inlines): both rules need the run's templates, and a render whose templates failed carries the files again.
 * Task 6f (set B): the same for the cuts in composition.md and surface-theme.md, which large-brand.md replaces on those
 * renders; they still cut the files where they come back (templates off, a tree without large-brand.md). List unchanged.
 */
export const RESET_CUTS = [
  { file: 'uds-ui-core/rules/shared/frame-anatomy.md', why: 'R19 ii: the imageSlug-built photo name (generated-asset)',
    text: "- Client app image: always use `<Img src={staticFile(imageSlug + '.png')}>` from the asset catalog\n" },
  { file: 'uds-ui-core/rules/ionos/product-frame-color.md', why: 'R18: the light canvas and the AI-showroom gradient',
    text: "**IONOS canvas.** The IONOS canvas (outside the interface) is `var(--surface-subtlest, #DBEDF8)`;\nan AI-showroom render paints it with the IONOS blue gradient instead, given as the render's\n`CANVAS BACKGROUND` line. Both are IONOS-only — no other brand uses them.\n\n" },
  { file: 'uds-ui-core/rules/ionos/product-frame-color.md', why: 'R18: surface-subtlest as the canvas',
    text: ' It belongs to the asset canvas outside the\ninterface (see `shared/surface-theme.md`). Using it on a panel makes that panel dissolve into\nthe canvas wherever the two meet.' },
  { file: 'uds-ui-core/rules/ionos/composition.md', why: 'R18: surface-subtlest as the backdrop',
    text: '| Subtle backdrop | `var(--surface-subtlest)` |\n' },
  { file: 'uds-ui-core/rules/shared/surface-theme.md', why: 'R18: surface-subtlest as the canvas',
    text: '  `var(--surface-subtlest)` (canvas only — see "Canvas vs interface base" below),\n' },
  { file: 'uds-ui-core/rules/shared/surface-theme.md', why: "R18: the IONOS light-blue canvas and the pointer to product-frame-color.md's cut paragraph",
    text: "- **The canvas belongs to the brand.** With no brand canvas rule it is TRANSPARENT: the\n  interface and its floating elements are the asset, and nothing is painted behind them.\n  A brand that paints its canvas says so in its own rule — IONOS:\n  `ionos/product-frame-color.md`; STRATO: `strato/visual-language.md`. Never carry one\n  brand's canvas (e.g. the IONOS light-blue `surface-subtlest` or its blue gradient) to another\n  brand.\n" },
  { file: 'uds-ui-core/rules/shared/surface-theme.md', why: 'R18: surface-subtlest reserved for the canvas',
    text: '\n- **Reserve `surface-subtlest` for the canvas.** It must NOT be used as an interface chrome\n  surface (frame, sidebar, panel, card, row) — the chrome tiers live in\n  `ionos/product-frame-color.md`.' },
  { file: 'uds-wireframe/rules/shared/constrained-viewport.md', why: "R18: the square example's root gradient",
    text: ', background: /* gradient */' },
  // Task 6b fix round 1 (ruling R31): large-hybrid.md's two frame paragraphs; agent-svc keeps the one of the render's
  // embed-style family (backdrop: background-*, floating-card; framed: interface-asset, inline-asset).
  { file: 'uds-wireframe/rules/ionos/large-hybrid.md', why: 'R31: the backdrop frame, cut on interface-asset and inline-asset',
    text: "On `background-*` and `floating-card` the photo is the one frame (the canvas or its style's card) and the UI floats over it: no product window, shell or skeleton page.\n\n" },
  { file: 'uds-wireframe/rules/ionos/large-hybrid.md', why: 'R31: the framed frame, cut on the backdrop styles',
    text: 'On `interface-asset` and `inline-asset` the one frame is the interface their embed rule describes, the photo in its slot.\n\n' },
  // Task 6d fix round 1 (ruling R40): frame-choice.md replaces placeholder-bars.md, so a render that inlines it cuts the
  // typing pattern's "placeholder bars" alternative (agent-svc: only where frame-choice.md is inlined). Task 6h: and where
  // large-hybrid.md is (it replaces placeholder-bars.md too; agent-svc's flag is now `bars`). Text and order unchanged.
  { file: 'uds-wireframe/rules/shared/motion-choreography.md', why: 'R40: placeholder bars as a typing pattern, cut where frame-choice.md or (Task 6h) large-hybrid.md replaces placeholder-bars.md',
    text: ', or placeholder bars whose `width` grows one after another on the entrance\ncurve' },
];

/** Rule 6: every cut text that does not occur exactly once; `read(file)` the file's text, or undefined when missing. */
export function checkCuts(read) {
  const problems = [];
  RESET_CUTS.forEach((c, i) => {
    const text = read(c.file);
    const n = text === undefined ? 0 : text.split(c.text).length - 1;
    if (n === 1) return;
    const where = text === undefined ? 'the file is missing' : `it occurs ${n} times`;
    problems.push(`${c.file}: agent-svc's IONOS_LARGE_RESET_CUTS[${i}] (${c.why}) must occur exactly once, but ${where}: ` +
      `"${c.text.trim().slice(0, 50).replace(/\n/g, '\\n')}…". Change it together with agent-svc src/agents/prompt.ts.`);
  });
  return problems;
}

/** Names that are not templates: the kit's components and the remotion primitives an example may use. */
const NOT_TEMPLATES = /^(?:Kit[A-Z]\w*|AbsoluteFill|Img)$/;
const PASCAL = '[A-Z][a-z0-9]+(?:[A-Z][a-z0-9]*)*';
const FENCE = /```tsx\n([\s\S]*?)```/g;

/** The frontmatter's lines (between the opening `---` and the next), or null when the text opens without one. */
function frontmatter(text) {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(text);
  return m ? m[1].split('\n') : null;
}

/** Rule 1 / 8: every frontmatter problem of `text` against `want` (one line per key, exactly as given, no other key). */
function checkFrontmatter(text, want) {
  const problems = [];
  const lines = frontmatter(text) ?? [];
  const keyOf = (l) => l.split(':')[0].trim();
  for (const w of want) {
    const got = lines.filter((l) => keyOf(l) === keyOf(w));
    if (got.length === 0) problems.push(`frontmatter: \`${w}\` is missing`);
    else if (got.length > 1 || got[0].trim() !== w) problems.push(`frontmatter: \`${got.join('`, `')}\`, not exactly \`${w}\``);
  }
  for (const l of lines) {
    if (l.trim() !== '' && !want.some((w) => keyOf(w) === keyOf(l))) problems.push(`frontmatter: \`${l}\` is a key the rule must not carry`);
  }
  return problems;
}

/** Rule 3: every template name `body` uses that `known` lacks (Kit* and remotion's names aside). */
function checkTemplates(body, known) {
  const problems = [];
  const prose = body.replace(FENCE, '');
  const names = new Set();
  for (const m of prose.matchAll(new RegExp(`\`<?(${PASCAL})\\b[^\`]*\``, 'g'))) names.add(m[1]);
  for (const [, code] of body.matchAll(FENCE)) {
    const bare = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    for (const m of bare.matchAll(new RegExp(`<(${PASCAL})[\\s/>.]`, 'g'))) names.add(m[1]);
  }
  for (const m of body.matchAll(/\.\/uds\/ionos\/([A-Za-z]\w*)/g)) names.add(m[1]);
  for (const n of names) {
    if (!NOT_TEMPLATES.test(n) && !known.has(n)) problems.push(`\`${n}\` is not a template in product-pop-out/ionos/ or product-pop-out/ (no such file or export)`);
  }
  return problems;
}

/** Rule 7: every backticked `<name>.md` in `body` that one of `replaced` (labels `<slug>/rules/<path>`) ends with. */
function checkReplacedNamed(body, replaced) {
  const problems = [];
  for (const m of body.matchAll(/`(?:[\w-]+\/)*([\w-]+\.md)`/g)) {
    const hit = replaced.find((label) => label.endsWith(`/${m[1]}`));
    if (hit) problems.push(`names \`${m[0].slice(1, -1)}\`, a rule the reset replaces on this rule's renders (${hit}): the prompt that carries this rule never carries it`);
  }
  return problems;
}

/** Rule 11 (Task 6h, the 6f review): the attribute names of every `<name …>` opening tag in `code`, each tag read whole (a
 *  quoted value and a `{…}` expression skipped at any depth, so a `size=` after `highlight={{ … }}` counts, while a `size`
 *  of a piece inside the card does not; a regex up to the first `>` stopped at the card's own `/>`). Comments aside. */
export function tagAttributes(code, name) {
  const bare = code.split('\n').map((l) => l.replace(/(^|\s)\/\/.*$/, '$1')).join('\n');
  const out = [];
  for (const m of bare.matchAll(new RegExp(`<${name}\\b`, 'g'))) {
    const attrs = [];
    let depth = 0;
    let quote = '';
    let word = '';
    const flush = () => { if (word) attrs.push(word); word = ''; };
    for (let j = m.index + m[0].length; j < bare.length; j += 1) {
      const c = bare[j];
      if (quote) { if (c === quote) quote = ''; continue; }
      if (c === '"' || c === "'" || c === '`') { if (depth === 0) flush(); quote = c; continue; }
      if (c === '{') { if (depth === 0) flush(); depth += 1; continue; }
      if (c === '}') { depth -= 1; continue; }
      if (depth > 0) continue;
      if (c === '>') { flush(); break; }
      if (/[\w?]/.test(c)) word += c;
      else flush();
    }
    out.push(attrs.filter((a) => /^[a-zA-Z]\w*\??$/.test(a)));
  }
  return out;
}

/** Every violation in the rule's `text`; `known` the template folders' file and export names. */
export function checkRule(text, known) {
  // 1. the scope, exactly: one line per key, as given, and no other key
  const problems = checkFrontmatter(text, FRONTMATTER);
  // 2. the size, examples included
  const size = [...text].length;
  if (size > MAX_CHARS) problems.push(`${size} characters, over the ${MAX_CHARS} cap`);
  // 3. the templates it names
  const body = text.replace(/^---\n[\s\S]*?\n---\n/, '');
  problems.push(...checkTemplates(body, known));
  // 4. the stored-runs-only layout
  if (body.includes('MomentLayout')) problems.push('names `MomentLayout` (kept for stored runs only, never a rule\'s)');
  // 5. the four cases' key phrases, in the user's order
  const at = PHRASES.map((p) => body.indexOf(p));
  PHRASES.forEach((p, i) => { if (at[i] < 0) problems.push(`the frame-choice phrase "${p}" is missing`); });
  const [site, ai, , hosting] = at;
  if (site >= 0 && ai >= 0 && hosting >= 0 && !(site < ai && ai < hosting)) {
    problems.push(`the frame-choice order is not "${PHRASES[0]}" → "${PHRASES[1]}" → "${PHRASES[3]}" (the first match wins)`);
  }
  // 7. no file the reset replaces on its renders (Task 6f: large-brand.md's too)
  problems.push(...checkReplacedNamed(body, PLAIN_REPLACED));
  // 11. the small window is the Console's alone: no example sizes CompactFrame (Task 6h: the whole element is read)
  for (const [, code] of body.matchAll(FENCE)) {
    for (const attrs of tagAttributes(code, 'CompactFrame')) {
      if (attrs.includes('size')) problems.push('an example sets `<CompactFrame size=…>`: CompactFrame takes the layout\'s default ' +
        `size, and only the ${SMALL_WINDOW_LAYOUT} section of layouts.md names S (Task 6e: codegen copied the example's size onto other layouts)`);
    }
  }
  // 12. the layouts path's agreements (Task 6h)
  if (!body.includes(FC_AI_CONSOLE)) problems.push(`the frame order does not say "${FC_AI_CONSOLE}" (the layout list must not beat it: an AI product's hosting or compliance claim got the Console in 6e)`);
  if (!body.includes(FC_PROMPT_HIGHLIGHT)) problems.push(`it does not say "${FC_PROMPT_HIGHLIGHT}" (6e: a PromptWindow sat outside CompactFrame)`);
  if (CATALOG.test(body)) problems.push('it names a catalog site: the customer\'s site is the `ShellPage` with the brief\'s words (6e: one catalog screenshot for two businesses)');
  if (THRESHOLD.test(body)) problems.push('it names a 600 px canvas threshold: CompactFrame gives the Console its small window itself, and only the Console\'s section of layouts.md names it (the 6f review)');
  if (body.includes(BUDGET_CLAUSE)) problems.push(`it states codegen's word rule ("${BUDGET_CLAUSE}"), which layouts.md's head states once`);
  return problems;
}

/** Rule 8: the generated-asset backdrop contract, each part a pattern and what it stands for. */
export const BACKDROP_CONTRACT = [
  [/staticFile\('<[^'>]+>\.png'\)/, "the photo by its literal file name, `staticFile('<…>.png')`"],
  [/objectFit: 'cover'/, "cover-fit, `objectFit: 'cover'`"],
  [/whole canvas/, 'the whole canvas on a full-bleed hybrid'],
  [/never a name built from `imageSlug`/, 'never a name built from `imageSlug`'],
];

/** Rule 8: every violation in large-hybrid.md's `text`; `known` as for checkRule. */
export function checkLargeHybrid(text, known) {
  const problems = checkFrontmatter(text, LARGE_HYBRID_FRONTMATTER);
  const size = [...text].length;
  if (size > LARGE_HYBRID_MAX_CHARS) problems.push(`${size} characters, over the ${LARGE_HYBRID_MAX_CHARS} cap`);
  const body = text.replace(/^---\n[\s\S]*?\n---\n/, '');
  problems.push(...checkTemplates(body, known));
  if (body.includes('MomentLayout')) problems.push('names `MomentLayout` (kept for stored runs only, never a rule\'s)');
  for (const [re, what] of BACKDROP_CONTRACT) {
    if (!re.test(body)) problems.push(`the backdrop contract the generated-asset gate checks lacks ${what}`);
  }
  problems.push(...checkReplacedNamed(body, HYBRID_REPLACED));
  // Task 6h: the floating panels are the shipped pieces with the brief's words (it replaces floating-card.md and
  // placeholder-bars.md), and the AI cards take the M badge only when it is listed (R37)
  for (const p of HYBRID_PIECES) if (!body.includes(`\`${p}\``) && !new RegExp(`<${p}\\b`).test(body)) problems.push(`it does not name the shipped \`${p}\` (Task 6h: the floating panels are the shipped pieces)`);
  if (!body.includes(HYBRID_NO_BARS)) problems.push(`it does not say "${HYBRID_NO_BARS}" (Task 6h: 4 of 4 hybrids drew grey bars in 6e)`);
  if (!body.includes(AI_BADGE_CLAUSE)) problems.push(`it does not state the AI cards' badge (R37: "${AI_BADGE_CLAUSE}")`);
  if (!body.includes(HYBRID_PROMPT_ROOT)) problems.push(`it does not say "${HYBRID_PROMPT_ROOT}" (agent-svc's IONOS STYLE line: a root child; fix round 1)`);
  if (!body.includes(HYBRID_AI_RESULT)) problems.push(`it does not say the AI result is the \`AiSuggestion\` "${HYBRID_AI_RESULT}" (Task 6j: hyb-devlocal built a KitCard)`);
  return problems;
}

/** Rule 10: every violation in large-brand.md's `text` (it names no template, so rule 3 does not read it). */
export function checkLargeBrand(text) {
  const problems = checkFrontmatter(text, LARGE_BRAND_FRONTMATTER);
  const size = [...text].length;
  if (size > LARGE_BRAND_MAX_CHARS) problems.push(`${size} characters, over the ${LARGE_BRAND_MAX_CHARS} cap`);
  const body = text.replace(/^---\n[\s\S]*?\n---\n/, '');
  if (body.includes('MomentLayout')) problems.push('names `MomentLayout` (kept for stored runs only, never a rule\'s)');
  problems.push(...checkReplacedNamed(body, BRAND_REPLACED));
  if (!body.includes(LARGE_BRAND_CANVAS)) problems.push(`its canvas sentence does not say "${LARGE_BRAND_CANVAS}" (R47: a photo hybrid's canvas)`);
  return problems;
}

/** Rule 9: every violation in layouts.md's `text`; `known` as for checkRule. */
export function checkLayouts(text, known) {
  const problems = checkFrontmatter(text, LAYOUTS_FRONTMATTER);
  const size = [...text].length;
  if (size > LAYOUTS_MAX_CHARS) problems.push(`${size} characters, over the ${LAYOUTS_MAX_CHARS} cap`);
  const body = text.replace(/^---\n[\s\S]*?\n---\n/, '');
  problems.push(...checkTemplates(body, known));
  if (body.includes('MomentLayout')) problems.push('names `MomentLayout` (kept for stored runs only, never a rule\'s)');
  problems.push(...checkReplacedNamed(body, PLAIN_REPLACED));
  // the sections, outside code fences: exactly LAYOUTS_SECTIONS in order, and no #/## heading after the first
  const lines = body.split('\n');
  const outside = [];
  let fence = false;
  lines.forEach((l, i) => { if (/^```/.test(l)) fence = !fence; else if (!fence) outside.push([l, i]); });
  const headings = outside.filter(([l]) => /^### /.test(l)).map(([l]) => l.trimEnd());
  if (headings.join('\n') !== LAYOUTS_SECTIONS.join('\n')) {
    const missing = LAYOUTS_SECTIONS.filter((h) => !headings.includes(h));
    const extra = headings.filter((h) => !LAYOUTS_SECTIONS.includes(h));
    problems.push(`the sections are not exactly LAYOUTS_SECTIONS in order (missing: ${missing.join(', ') || 'none'}; ` +
      `unknown: ${extra.join(', ') || 'none'}): agent-svc slices by these headings`);
  }
  const firstAt = outside.find(([l]) => /^### /.test(l))?.[1] ?? lines.length;
  for (const [l, i] of outside) if (i > firstAt && /^#{1,2} /.test(l)) problems.push(`line ${i + 1}: a \`${l.split(' ')[0]}\` heading after the first section (a slice keeps only the text before it)`);
  // a section: its heading line up to the next heading outside a code fence
  const starts = outside.filter(([l]) => /^### /.test(l)).map(([l, i]) => [l.trimEnd(), i]);
  const sectionOf = (heading) => {
    const k = starts.findIndex(([h]) => h === heading);
    if (k < 0) return undefined;
    return lines.slice(starts[k][1], k + 1 < starts.length ? starts[k + 1][1] : undefined).join('\n');
  };
  // each section states its contract's budgets (Task 6h: the README's `// budgets` line, quoted with the contract); a card
  // states no height of its own (Task 6g: CompactFrame places a shipped card by its own box); an AI card its badge (R37)
  for (const name of [...LAYOUT_NAMES, ...HIGHLIGHT_NAMES]) {
    const card = HIGHLIGHT_NAMES.includes(name);
    const section = sectionOf(card ? `### \`${name}\` (highlight)` : `### \`${name}\``);
    if (section === undefined) continue;
    if (!section.includes(`// budgets ${name}: `)) problems.push(`the \`${name}\` section states no budgets line ("// budgets ${name}: …", the README's): codegen keeps every word within it`);
    if (card && CARD_HEIGHT.test(section)) problems.push(`the \`${name}\` card states a height: CompactFrame places a shipped card by its own box (Task 6g)`);
    if (card && AI_BADGE_CARDS.includes(name) && !section.includes(AI_BADGE_CLAUSE)) problems.push(`the AI card \`${name}\` does not state its badge (R37: "${AI_BADGE_CLAUSE}")`);
  }
  // 12. codegen's word rule once, in the head every render keeps; the Console a non-AI product's; no catalog site
  const head = body.slice(0, body.indexOf('\n### ') < 0 ? undefined : body.indexOf('\n### '));
  const n = body.split(BUDGET_CLAUSE).length - 1;
  if (n !== 1 || !head.includes(BUDGET_CLAUSE)) problems.push(`"${BUDGET_CLAUSE}" occurs ${n} times${n === 1 ? ', outside the head' : ''}: codegen's word rule is stated once, in the head every slice keeps (Task 6h)`);
  if (!(sectionOf(`### ${LAYOUTS_INDEX}`) ?? '').includes(CONSOLE_INDEX)) problems.push(`the index does not list "${CONSOLE_INDEX}…" (Task 6h: an AI product's screen is never the Console)`);
  if (CATALOG.test(body)) problems.push('it names a catalog site: the customer\'s site is the `ShellPage` with the brief\'s words (Task 6h)');
  // 11. the small window is the Console's alone: its section says when, no other section (the index and the cards too,
  // Task 6h) names size S
  for (const heading of LAYOUTS_SECTIONS) {
    const section = sectionOf(heading);
    if (section === undefined) continue;
    if (heading === `### \`${SMALL_WINDOW_LAYOUT}\``) {
      if (!section.includes(SMALL_WINDOW_CLAUSE)) problems.push(`the \`${SMALL_WINDOW_LAYOUT}\` section does not keep "${SMALL_WINDOW_CLAUSE}" (rule 11: the small window is its alone)`);
    } else if (/\bsize S\b|size=["{']?S\b|\? 'S'/.test(section)) {
      problems.push(`the section "${heading.slice(4)}" names size S: the small window is the ${SMALL_WINDOW_LAYOUT}'s alone (rule 11)`);
    }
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

const KNOWN = new Set(['ContainerShell', 'AppWindow', 'DeviceApp', 'SiteHero', 'MomentLayout', 'siteLayouts', 'PromptWindow', ...LAYOUT_NAMES, ...HIGHLIGHT_NAMES, 'CompactFrame', 'ChatBubble', 'highlightCards']);
const FM = (lines = FRONTMATTER) => `---\n${lines.join('\n')}\n---\n`;
const BODY = [
  '# Frame choice',
  '',
  '1. Small canvas: not this rule.',
  "2. The frame shows a customer's website → `ContainerShell`, the site from `./uds/ionos/siteLayouts`.",
  '3. An AI-related product, or a dashboard view → `AppWindow`.',
  '4. Hosting or any other non-AI product → `ContainerShell`. Content: `KitText`.',
  `A layout keeps this order: ${FC_AI_CONSOLE}. With a layout ${FC_PROMPT_HIGHLIGHT}.`,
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
  ['exactly at the size cap (set A: 8,500)', pad(8500), 0],
  ['rule 1: `small: false` missing', fm('small: false', null) + BODY, 1],
  ['rule 1: `small: true`', fm('small: false', 'small: true') + BODY, 1],
  ['rule 1: `styles` missing', fm('styles: [plain]', null) + BODY, 1],
  ['rule 1: `styles: [plain, opaque-embed]` (R19 i: a photo hybrid)', fm('styles: [plain]', 'styles: [plain, opaque-embed]') + BODY, 1],
  ['rule 1: `stage: false` missing', fm('stage: false', null) + BODY, 1],
  ['rule 1: `stage: true`', fm('stage: false', 'stage: true') + BODY, 1],
  ['rule 1: `requires` missing', fm('requires: [templates]', null) + BODY, 1],
  ['rule 1: `requires: [templates, figma]`', fm('requires: [templates]', 'requires: [templates, figma]') + BODY, 1],
  ['rule 1: an extra key', FM([...FRONTMATTER, 'motion: [animation]']) + BODY, 1],
  ['rule 1: `replaces` missing (the eight pre-12-07 rules back on its renders)', fm(FRONTMATTER[4], null) + BODY, 1],
  ['rule 1: `replaces` without connector-line.md', fm(FRONTMATTER[4], FRONTMATTER[4].replace(', uds-wireframe/rules/shared/connector-line.md', '')) + BODY, 1],
  ['rule 1: `replaces` without floating-card.md (R29: the fixed cards supersede it)', fm(FRONTMATTER[4], FRONTMATTER[4].replace(', uds-wireframe/rules/shared/floating-card.md', '')) + BODY, 1],
  ['rule 1: `replaces` without placeholder-bars.md (R29: no skeleton bars)', fm(FRONTMATTER[4], FRONTMATTER[4].replace(', uds-wireframe/rules/shared/placeholder-bars.md', '')) + BODY, 1],
  ['rule 1: no frontmatter at all', BODY, 5],
  ['rule 2: one character over the cap', pad(8501), 1],
  ['rule 3: an unknown template in the prose', GOOD.replace('→ `AppWindow`.', '→ `AppFrame`.'), 1],
  ['rule 3: an unknown JSX tag in an example', GOOD.replace('<ContainerShell width', '<ContainerShel width'), 1],
  ['rule 3: an unknown context provider in an example', GOOD.replace('<AbsoluteFill>\n', '<AbsoluteFill>\n<Inset.Provider value={12}>\n'), 1],
  ['rule 3: an unknown ./uds/ionos/ path', GOOD.replace('./uds/ionos/siteLayouts', './uds/ionos/siteLayout'), 1],
  ['rule 3: Kit* and remotion names are not templates', GOOD.replace('`KitText`', '`KitText`, `KitButton`, `AbsoluteFill`, `Img`'), 0],
  ['rule 3: the shipped PromptWindow (product-pop-out/) is a template', GOOD.replace('`KitText`', '`KitText`, `PromptWindow`'), 0],
  ['rule 4: MomentLayout named', GOOD.replace('Content: `KitText`.', 'Never `MomentLayout`.'), 1],
  ['rule 5: "customer\'s website" missing', GOOD.replace("customer's website", 'site'), 1],
  ['rule 5: "AI-related" missing', GOOD.replace('AI-related', 'AI'), 1],
  ['rule 5: "dashboard" missing', GOOD.replace('dashboard', 'data'), 1],
  ['rule 5: "Hosting" missing', GOOD.replace('Hosting', 'Mail'), 1],
  ['rule 5: AI-related before the customer\'s website', GOOD
    .replace("2. The frame shows a customer's website", '2. An AI-related product')
    .replace('3. An AI-related product, or a dashboard view', "3. The frame shows a customer's website, or a dashboard view"), 1],
  ['rule 7: names a rule it replaces', GOOD.replace('Content: `KitText`.', 'Crop as `frame-anatomy.md` says.'), 1],
  ['rule 7: names a replaced rule by its folder', GOOD.replace('Content: `KitText`.', 'See `shared/constrained-viewport.md`.'), 1],
  ['rule 7: names floating-card.md (R29: replaced now)', GOOD.replace('Content: `KitText`.', 'Chrome: `floating-card.md`.'), 1],
  ['rule 7: a rule it keeps is fine', GOOD.replace('Content: `KitText`.', 'Motion: `movements.md`; layouts: `ionos/layouts.md`.'), 0],
  ['rule 7: names surface-theme.md (Task 6f: large-brand.md replaces it on the same renders)', GOOD.replace('Content: `KitText`.', 'The light default of `surface-theme.md`.'), 1],
  ['rule 7: names a style-guide rule large-brand.md replaces', GOOD.replace('Content: `KitText`.', 'Colours: `ionos-color-palette.md`.'), 1],
  ['rule 7: visual-language.md (kept with large-brand.md) is fine', GOOD.replace('Content: `KitText`.', 'Chrome overrides `visual-language.md`.'), 0],
  // Task 6h: and rule 12's 600 px cue, so two problems
  ['rule 11: an example sizes CompactFrame (the Console\'s S copied onto other layouts)', GOOD.replace('<AbsoluteFill>\n', "<AbsoluteFill>\n<CompactFrame size={height < 600 ? 'S' : 'M'} corner=\"bottom-right\">{(w, h) => null}</CompactFrame>\n"), 2],
  ['rule 11: an example sizes CompactFrame with a literal', GOOD.replace('<AbsoluteFill>\n', '<AbsoluteFill>\n<CompactFrame corner="bottom-right" size="S">{(w, h) => null}</CompactFrame>\n'), 1],
  ['rule 11: an example with CompactFrame at its default size is fine', GOOD.replace('<AbsoluteFill>\n', '<AbsoluteFill>\n<CompactFrame corner="bottom-right">{(w, h) => null}</CompactFrame>\n'), 0],
  ['rule 11: the contract\'s optional `size?="M"` is no size set', GOOD.replace('```tsx\n', '```tsx\n<CompactFrame size?="M" corner?="bottom-left">{(w, h) => null}</CompactFrame>\n'), 0],
  ['rule 11: a size after the highlight\'s braces (Task 6h: the whole element is read)', GOOD.replace('<AbsoluteFill>\n', '<AbsoluteFill>\n<CompactFrame corner="bottom-right" highlight={{ width: 320, height: 170, node: (<ControlCard title="a" />) }} size="S">{(w, h) => null}</CompactFrame>\n'), 1],
  ['rule 11: a piece\'s size inside the card is no window size', GOOD.replace('<AbsoluteFill>\n', '<AbsoluteFill>\n<CompactFrame corner="bottom-right" highlight={{ width: 320, height: 170, node: (<ControlCard title="a" />) }}>{(w, h) => <AppWindow size="M" />}</CompactFrame>\n'), 0],
  ['rule 12: the frame order lets an AI product take the Console', GOOD.replace(FC_AI_CONSOLE, 'the Console is for hosting'), 1],
  ['rule 12: the PromptWindow may sit outside CompactFrame', GOOD.replace(FC_PROMPT_HIGHLIGHT, 'the highlight is the card'), 1],
  ['rule 12: a catalog site fills the work surface', GOOD.replace('Content: `KitText`.', 'A catalog site the CLIENT SITE line names fills the work surface.'), 1],
  ['rule 12: a 600 px canvas cue', GOOD.replace('Content: `KitText`.', 'On a canvas 600 px high or more.'), 1],
  ['rule 12: codegen\'s word rule repeated here (layouts.md\'s head states it once)', GOOD.replace('Content: `KitText`.', `Every word stays ${BUDGET_CLAUSE}.`), 1],
];

// Rule 9: layouts.md.
const LFM = (lines = LAYOUTS_FRONTMATTER) => `---\n${lines.join('\n')}\n---\n`;
const LSECTION = (h) => {
  if (h === `### ${LAYOUTS_INDEX}`) return `${h}\n\n- \`Setup\`: a wizard\n${CONSOLE_INDEX} server status\n`;
  const name = /`(\w+)`/.exec(h)[1];
  const budgets = `\n\`\`\`tsx\n<${name} a />\n// budgets ${name}: a ≤ 9\n\`\`\`\n`;
  if (h === `### \`${SMALL_WINDOW_LAYOUT}\``) return `${h}\n\ntext; ${SMALL_WINDOW_CLAUSE}, else M.\n${budgets}`;
  if (!h.endsWith('(highlight)')) return `${h}\n\ntext\n${budgets}`;
  return `${h}\n\n\`<${name} … />\`.${AI_BADGE_CARDS.includes(name) ? ` ${AI_BADGE_CLAUSE}.` : ''}\n${budgets}`;
};
const LBODY = (sections = LAYOUTS_SECTIONS) => ['# IONOS app-frame layouts', '', `The brief names one. Every word stays ${BUDGET_CLAUSE}.`, '', ...sections.map(LSECTION)].join('\n');
const LGOOD = LFM() + LBODY();
const lfm = (from, to) => LFM(LAYOUTS_FRONTMATTER.map((l) => (l === from ? to : l)).filter((l) => l !== null));
const LAYOUTS_SELF_TEST = [
  // [name, text, problems]
  ['rule 9: a well-formed layouts rule', LGOOD, 0],
  ['rule 9: exactly at its size cap', `${LGOOD}${'x'.repeat(LAYOUTS_MAX_CHARS - [...LGOOD].length)}`, 0],
  ['rule 9: one character over its size cap', `${LGOOD}${'x'.repeat(LAYOUTS_MAX_CHARS + 1 - [...LGOOD].length)}`, 1],
  ['rule 9: `styles: [plain, opaque-embed]` (a photo hybrid)', lfm('styles: [plain]', 'styles: [plain, opaque-embed]') + LBODY(), 1],
  ['rule 9: `requires` missing (a render without the templates)', lfm('requires: [templates]', null) + LBODY(), 1],
  ['rule 9: a `replaces` key (it rides on frame-choice.md)', LFM([...LAYOUTS_FRONTMATTER, 'replaces: [uds-wireframe/rules/shared/movements.md]']) + LBODY(), 1],
  ['rule 9: a layout section missing', LFM() + LBODY(LAYOUTS_SECTIONS.filter((h) => h !== '### `Calendar`')), 1],
  // Task 6h: and with it the index's Console line (rule 12), so two problems
  ['rule 9: the index section missing (no fallback)', LFM() + LBODY(LAYOUTS_SECTIONS.slice(1)), 2],
  ['rule 9: an unknown section', LFM() + LBODY([...LAYOUTS_SECTIONS, '### `Kanban`']), 2],
  ['rule 9: a card without its (highlight) marker', LGOOD.replace('### `DomainCard` (highlight)', '### `DomainCard`'), 1],
  ['rule 9: sections out of order', LFM() + LBODY([LAYOUTS_SECTIONS[0], LAYOUTS_SECTIONS[2], LAYOUTS_SECTIONS[1], ...LAYOUTS_SECTIONS.slice(3)]), 1],
  ['rule 9: an index heading spelled as a movement id (`none`; and no index for rule 12)', LGOOD.replace(`### ${LAYOUTS_INDEX}`, '### `none`'), 2],
  ['rule 9: a ## heading after the first section', LGOOD.replace('### `Setup`\n\ntext\n', '### `Setup`\n\ntext\n\n## More\n\nx\n'), 1],
  ['rule 9: a heading inside a code fence is no section', LGOOD.replace('### `Setup`\n\ntext\n', '### `Setup`\n\n```tsx\n### `Fake`\n```\n'), 0],
  ['rule 9: a card states a height (Task 6g: CompactFrame places a shipped card by its own box)', LGOOD.replace('`<StatusCard … />`.', '`<StatusCard … />`. Height ≈ 190.'), 1],
  ['rule 9: the mobile page\'s height by its formula (Task 6g: its own box)', LGOOD.replace('`<MobileSite … />`.', '`<MobileSite … />`: round(width × 844 / 390).'), 1],
  ['rule 9: an AI card without its badge clause (R37)', LGOOD.replace(`\`<IncomingCall … />\`. ${AI_BADGE_CLAUSE}.`, '`<IncomingCall … />`.'), 1],
  ['rule 9: a non-AI card needs no badge clause', LGOOD, 0],
  ['rule 9: a layout section without its budgets line (Task 6h)', LGOOD.replace('// budgets Calendar: a ≤ 9\n', ''), 1],
  ['rule 9: a card section without its budgets line (Task 6h)', LGOOD.replace('// budgets DomainCard: a ≤ 9\n', ''), 1],
  ['rule 12: codegen\'s word rule missing', LGOOD.replace(` Every word stays ${BUDGET_CLAUSE}.`, ''), 1],
  ['rule 12: codegen\'s word rule per section, not once in the head', LGOOD.replace(` Every word stays ${BUDGET_CLAUSE}.`, '').replace('### `Setup`\n\ntext\n', `### \`Setup\`\n\nEvery word stays ${BUDGET_CLAUSE}.\n`), 1],
  ['rule 12: codegen\'s word rule twice', LGOOD.replace('### `Setup`\n\ntext\n', `### \`Setup\`\n\nEvery word stays ${BUDGET_CLAUSE}.\n`), 1],
  ['rule 12: the index lists the Console for any hosting status (an AI product\'s too)', LGOOD.replace(CONSOLE_INDEX, '- `Console`: a'), 1],
  ['rule 12: a catalog site', LGOOD.replace('The brief names one.', 'A catalog site fills the shell.'), 1],
  ['rule 9: an unknown template in a section\'s prose', LGOOD.replace('### `Setup`\n\ntext', '### `Setup`\n\nFrom `SetupWizard`.'), 1],
  ['rule 9: MomentLayout named', LGOOD.replace('The brief names one.', 'Never `MomentLayout`.'), 1],
  ['rule 9: names a file frame-choice.md replaces', LGOOD.replace('The brief names one.', 'Bars: `placeholder-bars.md`.'), 1],
  ['rule 7: names a file large-brand.md replaces (Task 6f)', LGOOD.replace('The brief names one.', 'Assets: `ionos/asset-integration.md`.'), 1],
  ['rule 11: the Console section without its small window', LGOOD.replace(`; ${SMALL_WINDOW_CLAUSE}, else M.`, '; size M.'), 1],
  ['rule 11: another layout names size S', LGOOD.replace('### `Setup`\n\ntext\n', '### `Setup`\n\ntext; size S on a wide canvas.\n'), 1],
  ['rule 11: another layout sizes its window S in code', LGOOD.replace('### `Setup`\n\ntext\n', "### `Setup`\n\n```tsx\n<CompactFrame size={height < 600 ? 'S' : 'M'} />\n```\n"), 1],
  ['rule 11: another layout at size M is fine', LGOOD.replace('### `Setup`\n\ntext\n', '### `Setup`\n\ntext; size M.\n'), 0],
  ['rule 11: the index names size S (Task 6h: it is read too)', LGOOD.replace(`${CONSOLE_INDEX} server status\n`, `${CONSOLE_INDEX} server status; size S on a wide canvas\n`), 1],
  ['rule 11: a card section names size S (Task 6h: read too)', LGOOD.replace('`<DomainCard … />`.', '`<DomainCard … />`, size S.'), 1],
];

// Rule 10: large-brand.md.
const BFM = (lines = LARGE_BRAND_FRONTMATTER) => `---\n${lines.join('\n')}\n---\n`;
const BBODY = [
  '# IONOS large canvas: brand',
  '',
  'Overpass for titles; Open Sans for body. `KitText` sets both. The AI CTA is `<KitButton concept="ai">`.',
  'The root `div` carries `data-brand` around `<ThemeProvider>` (there is no `Surface` component).',
  `The canvas is the CANVAS line's (${LARGE_BRAND_CANVAS}).`,
  '',
].join('\n');
const BGOOD = BFM() + BBODY;
const bfm = (from, to) => BFM(LARGE_BRAND_FRONTMATTER.map((l) => (l === from ? to : l)).filter((l) => l !== null));
const BRAND_SELF_TEST = [
  // [name, text, problems]
  ['rule 10: a well-formed brand digest (the kit\'s ThemeProvider and no Surface are no templates)', BGOOD, 0],
  ['rule 10: exactly at its size cap', `${BGOOD}${'x'.repeat(LARGE_BRAND_MAX_CHARS - [...BGOOD].length)}`, 0],
  ['rule 10: one character over its size cap', `${BGOOD}${'x'.repeat(LARGE_BRAND_MAX_CHARS + 1 - [...BGOOD].length)}`, 1],
  ['rule 10: `styles: [plain]` (the photo hybrids keep the five style-guide rules)', bfm('styles: [plain, opaque-embed]', 'styles: [plain]') + BBODY, 1],
  ['rule 10: `small` missing (IONOS small would lose the style guide)', bfm('small: false', null) + BBODY, 1],
  ['rule 10: `stage` missing', bfm('stage: false', null) + BBODY, 1],
  ['rule 10: `requires` missing (templates off would lose the style guide)', bfm('requires: [templates]', null) + BBODY, 1],
  ['rule 10: `replaces` without surface-theme.md', bfm(LARGE_BRAND_FRONTMATTER[4], LARGE_BRAND_FRONTMATTER[4].replace(', uds-ui-core/rules/shared/surface-theme.md', '')) + BBODY, 1],
  ['rule 10: `replaces` without a style-guide rule', bfm(LARGE_BRAND_FRONTMATTER[4], LARGE_BRAND_FRONTMATTER[4].replace('uds-style-guide/rules/ionos-typography.md, ', '')) + BBODY, 1],
  ['rule 10: `replaces` plus visual-language.md (the look authority frame-choice.md points to)', bfm(LARGE_BRAND_FRONTMATTER[4], LARGE_BRAND_FRONTMATTER[4].replace(']', ', uds-ui-core/rules/ionos/visual-language.md]')) + BBODY, 1],
  ['rule 10: an extra key', BFM([...LARGE_BRAND_FRONTMATTER, 'motion: [animation]']) + BBODY, 1],
  ['rule 10: no frontmatter at all', BBODY, 5],
  ['rule 10: MomentLayout named', BGOOD.replace('`KitText` sets both.', 'Never `MomentLayout`.'), 1],
  ['rule 10: names a rule it replaces', BGOOD.replace('`KitText` sets both.', 'See `ionos-typography.md`.'), 1],
  ['rule 10: names a file frame-choice.md replaces (its plain renders)', BGOOD.replace('`KitText` sets both.', 'Bars: `placeholder-bars.md`.'), 1],
  ['rule 10: names a file large-hybrid.md replaces (its hybrid renders)', BGOOD.replace('`KitText` sets both.', 'See `image-backdrop.md`.'), 1],
  ['rule 10: a rule it keeps is fine', BGOOD.replace('`KitText` sets both.', 'The look: `visual-language.md`.'), 0],
  ['rule 10: every photo hybrid\'s photo called its canvas (R47: background-full only)', BGOOD.replace(LARGE_BRAND_CANVAS, 'on a photo hybrid, the photo is the canvas'), 1],
];

// Rule 8: large-hybrid.md.
const HFM = (lines = LARGE_HYBRID_FRONTMATTER) => `---\n${lines.join('\n')}\n---\n`;
const HBODY = [
  '# IONOS large hybrid',
  '',
  "The photo: `<Img src={staticFile('<slug>.png')} />`, never a name built from `imageSlug`, `objectFit: 'cover'`; on",
  'a full-bleed hybrid it fills the whole canvas. A floating AI prompt is the shipped `PromptWindow`; a chip is `KitPill`.',
  `Panels: \`AiSuggestion\` ${HYBRID_AI_RESULT}, \`StatusCard\`, \`ChatBubble\`s, the brief's words, ${HYBRID_NO_BARS}. ${AI_BADGE_CLAUSE}. A prompt: ${HYBRID_PROMPT_ROOT}.`,
  '',
].join('\n');
const HGOOD = HFM() + HBODY;
const hfm = (from, to) => HFM(LARGE_HYBRID_FRONTMATTER.map((l) => (l === from ? to : l)).filter((l) => l !== null));
const HYBRID_SELF_TEST = [
  // [name, text, problems]
  ['rule 8: a well-formed hybrid rule', HGOOD, 0],
  ['rule 8: exactly at its size cap', `${HGOOD}${'x'.repeat(LARGE_HYBRID_MAX_CHARS - [...HGOOD].length)}`, 0],
  ['rule 8: one character over its size cap', `${HGOOD}${'x'.repeat(LARGE_HYBRID_MAX_CHARS + 1 - [...HGOOD].length)}`, 1],
  ['rule 8: `styles: [plain, opaque-embed]` (a plain render)', hfm('styles: [opaque-embed]', 'styles: [plain, opaque-embed]') + HBODY, 1],
  ['rule 8: `small` missing', hfm('small: false', null) + HBODY, 1],
  ['rule 8: `requires` missing', hfm('requires: [templates]', null) + HBODY, 1],
  ['rule 8: `replaces` without image-backdrop.md', hfm(LARGE_HYBRID_FRONTMATTER[4], LARGE_HYBRID_FRONTMATTER[4].replace(', uds-ui-core/rules/ionos/image-backdrop.md', '')) + HBODY, 1],
  ['rule 8: `replaces` plus an embed rule', hfm(LARGE_HYBRID_FRONTMATTER[4], LARGE_HYBRID_FRONTMATTER[4].replace(']', ', uds-ui-core/rules/shared/embed-preamble.md]')) + HBODY, 1],
  ['rule 8: an extra key', HFM([...LARGE_HYBRID_FRONTMATTER, 'wide: true']) + HBODY, 1],
  ['rule 8: no frontmatter at all', HBODY, 5],
  ['rule 8: no literal staticFile name', HGOOD.replace("staticFile('<slug>.png')", 'staticFile(name)'), 1],
  ['rule 8: no cover-fit', HGOOD.replace("`objectFit: 'cover'`", 'contain'), 1],
  ['rule 8: the AI result not the embed rule\'s card (Task 6j)', HGOOD.replace(` ${HYBRID_AI_RESULT}`, ''), 1],
  ['rule 8: not the whole canvas', HGOOD.replace('whole canvas', 'canvas'), 1],
  ['rule 8: the imageSlug-built name not ruled out', HGOOD.replace('never a name built from `imageSlug`', 'or `imageSlug`'), 1],
  ['rule 8: an unknown template', HGOOD.replace('a chip is `KitPill`', 'a chip is `PromptCard`'), 1],
  ['rule 8: MomentLayout named', HGOOD.replace('a chip is `KitPill`', 'never `MomentLayout`'), 1],
  ['rule 8: names a rule it replaces', HGOOD.replace('a chip is `KitPill`', 'see `image-backdrop.md`'), 1],
  ['rule 7: names surface-theme.md (Task 6f: large-brand.md replaces it on the hybrids too)', HGOOD.replace('a chip is `KitPill`', 'see `shared/surface-theme.md`'), 1],
  ['rule 7: names floating-card.md and placeholder-bars.md (Task 6h: replaced on the hybrids now)', HGOOD.replace('a chip is `KitPill`', 'chrome per `floating-card.md`, bars per `placeholder-bars.md`'), 2],
  ['rule 8: `replaces` without placeholder-bars.md (Task 6h: the panels carry words)', hfm(LARGE_HYBRID_FRONTMATTER[4], LARGE_HYBRID_FRONTMATTER[4].replace(', uds-wireframe/rules/shared/placeholder-bars.md', '')) + HBODY, 1],
  ['rule 8: `replaces` without floating-card.md (Task 6h: the shipped cards)', hfm(LARGE_HYBRID_FRONTMATTER[4], LARGE_HYBRID_FRONTMATTER[4].replace(', uds-wireframe/rules/shared/floating-card.md', '')) + HBODY, 1],
  ['rule 8: no shipped chat bubble (Task 6h)', HGOOD.replace('`ChatBubble`s', 'bubbles'), 1],
  ['rule 8: the AI suggestion card named in code is enough', HGOOD.replace('`AiSuggestion`', '<AiSuggestion label="a" />'), 0],
  ['rule 8: the panels may be bars (Task 6h)', HGOOD.replace(HYBRID_NO_BARS, 'bars where words are missing'), 1],
  ['rule 8: the AI cards\' badge unstated (R37)', HGOOD.replace(` ${AI_BADGE_CLAUSE}.`, ''), 1],
  ['rule 8: the PromptWindow in a placing div, not a root child (fix round 1)', HGOOD.replace(HYBRID_PROMPT_ROOT, 'the shipped `PromptWindow` in an absolute `div` of yours'), 1],
];

// Rule 6: a fixture tree holding every cut text once (the files' other prose aside), and the two ways it breaks.
const CUT_TREE = () => {
  const tree = new Map();
  for (const c of RESET_CUTS) tree.set(c.file, `${tree.get(c.file) ?? '# a rule\n\n'}${c.text}\n\nmore prose\n`);
  return tree;
};
const cutFixture = (edit) => { const t = CUT_TREE(); edit(t); return (f) => t.get(f); };
const CUT_SELF_TEST = [
  // [name, read, problems]
  ['rule 6: every cut text once', cutFixture(() => {}), 0],
  ['rule 6: a cut text missing (the sentence reworded)', cutFixture((t) => t.set(RESET_CUTS[0].file, t.get(RESET_CUTS[0].file).replace(RESET_CUTS[0].text, 'reworded\n'))), 1],
  ['rule 6: a multi-line cut text rewrapped', cutFixture((t) => { const c = RESET_CUTS.find((x) => x.text.includes('\n') && x.text.trim().includes('\n')); t.set(c.file, t.get(c.file).replace(c.text, c.text.replace('\n', ' \n'))); }), 1],
  ['rule 6: a cut text twice', cutFixture((t) => t.set(RESET_CUTS[1].file, `${t.get(RESET_CUTS[1].file)}${RESET_CUTS[1].text}`)), 1],
  ['rule 6: a cut file missing', cutFixture((t) => t.delete(RESET_CUTS[0].file)), RESET_CUTS.filter((c) => c.file === RESET_CUTS[0].file).length],
];

function selfTest() {
  let failed = 0;
  for (const [name, read, want] of CUT_SELF_TEST) {
    const problems = checkCuts(read);
    const ok = problems.length === want && problems.every((p) => p.includes('IONOS_LARGE_RESET_CUTS'));
    if (!ok) failed += 1;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${problems.length} problem(s)${ok ? '' : ` — want ${want}, each naming the agent-svc cut`}` +
      `${problems.length ? `\n       ${problems.join('\n       ')}` : ''}`);
  }
  for (const [check, fixtures] of [[checkRule, SELF_TEST], [checkLargeHybrid, HYBRID_SELF_TEST], [checkLayouts, LAYOUTS_SELF_TEST], [checkLargeBrand, BRAND_SELF_TEST]]) {
    for (const [name, text, want] of fixtures) {
      const problems = check(text, KNOWN);
      const ok = problems.length === want;
      if (!ok) failed += 1;
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${problems.length} problem(s)${ok ? '' : ` — want ${want}`}` +
        `${problems.length ? `\n       ${problems.join('\n       ')}` : ''}`);
    }
  }
  const total = SELF_TEST.length + CUT_SELF_TEST.length + HYBRID_SELF_TEST.length + LAYOUTS_SELF_TEST.length + BRAND_SELF_TEST.length;
  if (failed) { console.error(`SELF-TEST FAILED: ${failed} of ${total} fixtures`); process.exit(1); }
  console.log(`self-test OK — ${total} fixtures`);
  process.exit(0);
}
if (process.argv.includes('--self-test')) selfTest();

if (!existsSync(RULE)) { console.error(`CANNOT DETERMINE: ${SHOWN(RULE)} does not exist`); process.exit(2); }
if (!existsSync(TEMPLATES)) { console.error(`CANNOT DETERMINE: ${SHOWN(TEMPLATES)} does not exist`); process.exit(2); }
const ionosKnown = templateNames(TEMPLATES);
if (ionosKnown.size === 0) { console.error(`CANNOT DETERMINE: no template module in ${SHOWN(TEMPLATES)}`); process.exit(2); }
// The IONOS templates, plus the shipped PromptWindow one folder up (`./uds/PromptWindow`).
const known = new Set([...ionosKnown, ...templateNames(SHARED_TEMPLATES)]);
const text = readFileSync(RULE, 'utf8');
const problems = checkRule(text, known);
// Rule 6 reports its own file, so its problems carry their path already.
const cutProblems = checkCuts((f) => (existsSync(join(SKILLS, f)) ? readFileSync(join(SKILLS, f), 'utf8') : undefined));
// Rule 8: large-hybrid.md ships with frame-choice.md (agent-svc inlines both on the same release); missing is a violation.
const hybridText = existsSync(HYBRID_RULE) ? readFileSync(HYBRID_RULE, 'utf8') : undefined;
const hybridProblems = hybridText === undefined ? ['is missing (it ships with frame-choice.md: the IONOS large photo hybrids)'] : checkLargeHybrid(hybridText, known);
// Rule 9: layouts.md ships with frame-choice.md (agent-svc and the moderator need both, and the layouts' templates).
const layoutsText = existsSync(LAYOUTS_RULE) ? readFileSync(LAYOUTS_RULE, 'utf8') : undefined;
const layoutsProblems = layoutsText === undefined ? ['is missing (it ships with frame-choice.md: the app-frame layouts\' contracts)'] : checkLayouts(layoutsText, known);
// Rule 10: large-brand.md ships with frame-choice.md (Task 6f: the user adopted set B); missing is a violation.
const brandText = existsSync(BRAND_RULE) ? readFileSync(BRAND_RULE, 'utf8') : undefined;
const brandProblems = brandText === undefined ? ['is missing (it ships with frame-choice.md: the IONOS large brand digest, set B)'] : checkLargeBrand(brandText);
if (VERBOSE) {
  console.log(`${SHOWN(RULE)}: ${[...text].length} characters (cap ${MAX_CHARS})`);
  if (hybridText !== undefined) console.log(`${SHOWN(HYBRID_RULE)}: ${[...hybridText].length} characters (cap ${LARGE_HYBRID_MAX_CHARS})`);
  if (layoutsText !== undefined) console.log(`${SHOWN(LAYOUTS_RULE)}: ${[...layoutsText].length} characters (cap ${LAYOUTS_MAX_CHARS})`);
  if (brandText !== undefined) console.log(`${SHOWN(BRAND_RULE)}: ${[...brandText].length} characters (cap ${LARGE_BRAND_MAX_CHARS})`);
}
if (problems.length || cutProblems.length || hybridProblems.length || layoutsProblems.length || brandProblems.length) {
  for (const p of problems) console.error(`VIOLATION: ${SHOWN(RULE)}: ${p}`);
  for (const p of cutProblems) console.error(`VIOLATION: skills/${p}`);
  for (const p of hybridProblems) console.error(`VIOLATION: ${SHOWN(HYBRID_RULE)}: ${p}`);
  for (const p of layoutsProblems) console.error(`VIOLATION: ${SHOWN(LAYOUTS_RULE)}: ${p}`);
  for (const p of brandProblems) console.error(`VIOLATION: ${SHOWN(BRAND_RULE)}: ${p}`);
  process.exit(1);
}
console.log(`OK — ${SHOWN(RULE)}: scope and replaces, size (${[...text].length} ≤ ${MAX_CHARS}), templates and frame-choice ` +
  `order; the ${RESET_CUTS.length} texts agent-svc cuts each occur once; ${SHOWN(HYBRID_RULE)}: scope and replaces, size ` +
  `(${[...hybridText].length} ≤ ${LARGE_HYBRID_MAX_CHARS}), templates and the generated-asset backdrop contract; ` +
  `${SHOWN(LAYOUTS_RULE)}: scope, size (${[...layoutsText].length} ≤ ${LAYOUTS_MAX_CHARS}), the ${LAYOUTS_SECTIONS.length} sections ` +
  `agent-svc slices by, each with its budgets line, templates, the Console's small window alone; the layouts path's ` +
  `agreements (one word rule, the Console non-AI, the PromptWindow in CompactFrame, no catalog site); ${SHOWN(BRAND_RULE)}: scope and ` +
  `replaces, size (${[...brandText].length} ≤ ${LARGE_BRAND_MAX_CHARS}); no IONOS-large-only rule names a file the reset replaces`);
process.exit(0);
