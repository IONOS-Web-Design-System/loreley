import { existsSync, readFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';
import ts from 'typescript';
import { createElement, type ReactElement } from 'react';
import * as jsxRuntime from 'react/jsx-runtime';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

// Task 15: a rule example runs as a component on this clock (`runExample`); the other tests here call no hook.
const clock = vi.hoisted(() => ({ frame: 0, durationInFrames: 150, fps: 30, width: 1280, height: 549 }));
vi.mock('remotion', async (importOriginal) => ({
  ...(await importOriginal<typeof import('remotion')>()),
  useCurrentFrame: () => clock.frame,
  useVideoConfig: () => ({
    width: clock.width, height: clock.height, fps: clock.fps, durationInFrames: clock.durationInFrames, id: 'test',
    defaultProps: {}, props: {}, defaultCodec: null, defaultOutName: null, defaultVideoImageFormat: null,
    defaultPixelFormat: null, defaultProResProfile: null,
  }),
}));

import * as remotion from 'remotion';
import { ChatBubble } from '../../ionos/ChatBubble';
import { FocusCard, FOCUS_PADDING } from '../../ionos/FocusCard';
import { HEAD_PILL_LINE, HEAD_ROW_HEIGHT, HeadRow } from '../../ionos/HeadRow';
import { CheckRows, INTERACTION_CONTENT_W, INTERACTION_METRICS, TextField } from '../../ionos/interactions';
import { momentFocusBand } from '../../ionos/MomentLayout';
import { MOMENT_ARRANGEMENTS, MOMENT_FAMILIES, momentPlacement } from '../../ionos/momentGeometry';
import { fits, textWidth } from '../../ionos/textFit';
import { walk, type StyledEl } from './helpers';
import { chromiumAvailable, layoutInChromium } from './chromium';

// Fix wave W10 (ledger 18): the IONOS large rule's ```tsx examples are the most-copied code in three repos (codegen copies
// them, agent-svc and the moderator quote their names), so they must typecheck against the shipped templates under the
// render workspace's compiler options (agent-svc `template/remotion-starter/tsconfig.json`: strict, Bundler,
// isolatedModules). Each example is wrapped the way codegen writes a composition: the imports its names need (and, Task 12,
// its own icon import; Task 14, the template's `HeadRow`, which replaced the composition's own), `texts: Record<string,
// string>`, the lines before `<MomentLayout` as the body and the JSX as the return. The files are virtual, placed beside
// the templates, so the real modules resolve; nothing is written to disk.
const HERE = dirname(fileURLToPath(import.meta.url));
const TEMPLATES = resolve(HERE, '../..'); // product-pop-out
const IONOS = join(TEMPLATES, 'ionos');
const RULE = resolve(TEMPLATES, '../../../uds-wireframe/rules/ionos/large-format.md');
const VIRTUAL_DIR = join(TEMPLATES, '__rule_examples__');

/** The workspace's compiler options (the render workspace tsconfig). */
const OPTIONS: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
  lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'], jsx: ts.JsxEmit.ReactJSX, strict: true,
  esModuleInterop: true, forceConsistentCasingInFileNames: true, resolveJsonModule: true, skipLibCheck: true,
  isolatedModules: true, noEmit: true,
};
const REMOTION = ['Easing', 'interpolate', 'staticFile', 'useCurrentFrame', 'useVideoConfig'];
/** Exported names of a module group (`export function X` / `export const X`). */
const exportsOf = (file: string) =>
  [...readFileSync(join(IONOS, `${file}.tsx`), 'utf8').matchAll(/^export (?:function|const) (\w+)/gm)].map((m) => m[1]!);

export function ruleExamples(rule: string): string[] {
  return [...rule.matchAll(/```tsx\n([\s\S]*?)```/g)].map((m) => m[1]!);
}

/** One example as a composition file: imports for every template name it uses, the composition's own rows, a body. */
export function wrapExample(block: string, i: number): string {
  const lines = block.split('\n');
  const at = lines.findIndex((l) => l.startsWith('<MomentLayout'));
  if (at < 0) throw new Error(`example ${i + 1} has no <MomentLayout`);
  const body = lines.slice(0, at).filter((l) => !l.startsWith('import ') && !l.startsWith('//'));
  // Task 12: an example's own icon import (the context row's `icon`, an svgData glyph) is kept, hoisted with the rest
  const icons = lines.filter((l) => /^import \{ svgData as \w+ \} from '@ionos-web-design-system\/icon\/system\/[\w-]+';$/.test(l));
  const jsx = lines.slice(at).join('\n').trimEnd();
  const used = (n: string) => new RegExp(`\\b${n}\\b`).test(block);
  const own = (n: string) => existsSync(join(IONOS, `${n}.tsx`)) && exportsOf(n).includes(n);
  const named: Record<string, string> = {};
  for (const group of ['siteLayouts', 'interactions', 'parts']) for (const n of exportsOf(group)) named[n] = group;
  named.useMomentCursor = 'MomentCursor';
  const pieces = [...new Set([...block.matchAll(/\b[A-Z]\w+\b/g)].map((m) => m[0]))].filter((n) => !named[n] && own(n));
  const imports = [
    `import { ${REMOTION.filter(used).join(', ')} } from 'remotion';`,
    ...pieces.map((n) => `import { ${n} } from '../ionos/${n}';`),
    ...Object.entries(named).filter(([n]) => used(n)).map(([n, f]) => `import { ${n} } from '../ionos/${f}';`),
    ...icons,
  ];
  return `${imports.join('\n')}
export function Example${i + 1}({ texts, transparent }: { texts: Record<string, string>; transparent?: boolean }) {
${body.join('\n')}
  return (
${jsx}
  );
}
`;
}

/** tsc's diagnostics for the given virtual files (real files resolve from disk). */
export function typecheck(files: Record<string, string>): string[] {
  const host = ts.createCompilerHost(OPTIONS);
  const getSourceFile = host.getSourceFile.bind(host);
  host.getSourceFile = (name, lang, ...rest) =>
    name in files ? ts.createSourceFile(name, files[name]!, lang, true, ts.ScriptKind.TSX) : getSourceFile(name, lang, ...rest);
  const fileExists = host.fileExists.bind(host);
  host.fileExists = (name) => name in files || fileExists(name);
  const readFile = host.readFile.bind(host);
  host.readFile = (name) => files[name] ?? readFile(name);
  const program = ts.createProgram(Object.keys(files), OPTIONS, host);
  return ts.getPreEmitDiagnostics(program)
    .filter((d) => !d.file || d.file.fileName in files) // the templates' own errors are templates' typecheck's job
    .map((d) => `${d.file ? `${d.file.fileName.slice(VIRTUAL_DIR.length + 1)}: ` : ''}${ts.flattenDiagnosticMessageText(d.messageText, '\n')}`);
}

type ExampleComponent = (p: { texts: Record<string, string>; transparent?: boolean }) => ReactElement;
/** Task 15: one wrapped example (`wrapExample`) as a component — transpiled to CommonJS and run against the real templates,
 *  imported here, so they read this file's clock. Nothing is written to disk. */
export async function runExample(src: string): Promise<ExampleComponent> {
  const js = ts.transpileModule(src, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
  } }).outputText;
  const mods: Record<string, unknown> = { remotion, 'react/jsx-runtime': jsxRuntime };
  for (const [, id] of js.matchAll(/require\("([^"]+)"\)/g)) {
    if (id! in mods) continue;
    const local = id!.startsWith('../ionos/') ? join(IONOS, `${id!.slice('../ionos/'.length)}.tsx`) : null;
    mods[id!] = await import(local && existsSync(local) ? local : id!);
  }
  const exports: Record<string, unknown> = {};
  new Function('require', 'exports', js)((id: string) => mods[id], exports);
  return Object.values(exports).find((v) => typeof v === 'function') as ExampleComponent;
}

describe('the large rule\'s TSX examples typecheck against the templates (fix wave W10, ledger 18)', () => {
  const blocks = ruleExamples(readFileSync(RULE, 'utf8'));
  const files = Object.fromEntries(blocks.map((b, i) => [join(VIRTUAL_DIR, `Example${i + 1}.tsx`), wrapExample(b, i)]));

  it('the rule has its two examples (the AI board and the brand press)', () => {
    expect(blocks.length).toBeGreaterThanOrEqual(2);
    expect(blocks.some((b) => b.includes('useMomentCursor(points)'))).toBe(true);
  });

  // Task 9h H2/H3: the select-box example draws its menu in `focusOverlay`, never inside the clipping FocusCard.
  it('a menu example: the MenuList in focusOverlay, outside the FocusCard', () => {
    const menu = blocks.filter((b) => b.includes('<MenuList'));
    expect(menu.length).toBeGreaterThanOrEqual(1);
    for (const b of menu) {
      const card = b.slice(b.indexOf('<FocusCard'), b.indexOf('</FocusCard>'));
      expect(card).not.toContain('MenuList');
      expect(b.indexOf('focusOverlay={')).toBeGreaterThan(b.indexOf('</FocusCard>'));
      expect(b.indexOf('<MenuList')).toBeGreaterThan(b.indexOf('focusOverlay={'));
    }
  });

  // Illustration movements (Task 7): a movement may rearrange the board (MomentLayout's `place`, skills Task 4); at least one
  // example shows it with extra pieces, so codegen copies a typechecked arrangement. Final review I1a: the example passes
  // the brief's movement (`movement="gather"`: the overview card right, no context card) and adds only its pieces.
  it('a movement example arranges the board with `movement` and `place` pieces', () => {
    const placed = blocks.filter((b) => /\bplace=\{\{/.test(b));
    expect(placed.length).toBeGreaterThanOrEqual(1);
    expect(placed.some((b) => /movement="gather"/.test(b) && /pieces: \[/.test(b))).toBe(true);
  });

  // Task 7 fix round 1 (review Important 2, Minors 1–2): the AI board types a draft only when the brief's words give one
  // (a hybrid has none: thinking lines only), inside the movement's window; the gather pieces take their box's width.
  it('the AI board types only `texts.draft`, done by 60 %; else thinking lines; the gather pieces are sized to their box', () => {
    const board = blocks.find((b) => b.includes('<InlineAiThinking'))!;
    expect(board).toMatch(/\{texts\.draft && frame >= 0\.45 \* d \? \(/);
    expect(board).toMatch(/\) : <InlineAiThinking focused=\{false\} compact width=\{b\.w - 40\} \/>\}/);
    expect(board).toContain('[0.45 * d, 0.6 * d]');
    expect(board).toContain('draft.slice(0, Math.round(fade * draft.length))');
    const gather = blocks.find((b) => /\bplace=\{\{/.test(b))!;
    expect(gather).toMatch(/\(b: \{ w: number \}\) => \([\s\S]*<SubContentCard tone="light" width=\{b\.w\}>/);
  });

  // Task 12 (spec addendum 2026-12-14, the user's review of mv-p14-ionos-3cfee1fe: a white glyph on the light card): every
  // floating example's context card is the template's row — its icon an svgData glyph the template colours, its title and
  // meta the sentence's context words from `texts` — never a row of codegen's own, an icon colour or the default bars.
  it('the floating examples\' context card passes `row` (the template draws and colours it), never an own row or colour', () => {
    const floating = blocks.filter((b) => b.includes('layout="floating"') && /context=\{\(b\) => <SubContentCard\b/.test(b));
    expect(floating.length).toBeGreaterThanOrEqual(3);
    for (const b of floating) {
      expect(b).toContain('context={(b) => <SubContentCard tone="light" width={b.w} row={{ icon, title: texts.contextTitle, meta: texts.contextMeta }} />}');
      expect(b).toMatch(/^import \{ svgData as icon \} from '@ionos-web-design-system\/icon\/system\/filled-[\w-]+';$/m);
      expect(b).not.toMatch(/\bIconRow\b|colou?r[=:]/);
    }
    // no example anywhere draws a context row of its own any more
    for (const b of blocks) expect(b).not.toMatch(/\bIconRow\b/);
  });

  // Task 14 (spec Addendum B 2026-12-14, the user's item 1): the template draws the focused card's head row; the examples
  // pass its words (`title`, `line`, the pill's `label` and its fade `shown`), never a head row, a layout or a pill of
  // their own, and the rule no longer asks for an own component.
  it('every example\'s head row is the template\'s HeadRow, words only; the rule asks for no own HeadRow', () => {
    const heads = blocks.filter((b) => b.includes('<FocusCard'));
    expect(heads.length).toBeGreaterThanOrEqual(4);
    for (const b of heads) {
      expect(b).toMatch(/<HeadRow title=\{texts\.\w+ \?\? ''\}/);
      expect(b).not.toMatch(/<HeadRow\b[^>]*\bname=/);
      expect(b).not.toMatch(/<HeadRow[\s\S]*?<StatusPill[^>]*size="s"/);
    }
    expect(files[Object.keys(files)[0]!]).toMatch(/^import \{ HeadRow \} from '\.\.\/ionos\/HeadRow';$/m);
    const rule = readFileSync(RULE, 'utf8').replace(/\s+/g, ' ');
    expect(rule).not.toContain('your own component');
    expect(rule).toMatch(/`HeadRow` \(`\.\/uds\/ionos\/HeadRow`\)/);
  });

  it('every example typechecks under the workspace options', () => {
    expect(typecheck(files)).toEqual([]);
  }, 120_000);

  it('the check is not vacuous: a wrong cursor action or an unknown prop fails', () => {
    const [name, src] = Object.entries(files).find(([, s]) => s.includes("act: 'click'"))!;
    expect(typecheck({ [name]: src.replace("act: 'click'", "act: 'tap'") }).join('\n')).toMatch(/\btap\b/);
    const [name1, src1] = Object.entries(files)[0]!;
    expect(typecheck({ [name1]: src1.replace('<MomentLayout ', '<MomentLayout bogus ') }).join('\n')).toMatch(/bogus/);
  }, 120_000);
});

// Task 9i (lg3 e2e findings F1–F9 and the prod replay): what the rule must say, each pinned so a ruling cannot silently
// fall out of the rule. `flat` is the rule with its line breaks folded (the rule wraps at ~100 columns).
describe('Task 9i rulings in the rule', () => {
  const rule = readFileSync(RULE, 'utf8');
  const flat = rule.replace(/\s+/g, ' ');
  const s3 = flat.slice(flat.indexOf('## 3. The slots'), flat.indexOf('## 4. The composition'));
  const row = (name: string) => new RegExp(`\\| ${name} \\| [^|]+ \\| ([^|]+) \\|`).exec(s3)?.[1] ?? '';

  it('R1: type and search are the drawn TextField; no removed kit component is named anywhere', () => {
    expect(row('type')).toContain('`TextField`');
    expect(row('search with suggestions')).toContain('`TextField search` + `MenuList`');
    for (const gone of ['KitInput', 'KitPromptBar']) expect(rule, gone).not.toMatch(new RegExp(`\\b${gone}\\b`));
    expect(flat).toMatch(/never `KitSearchInput` or `KitDomainSearch`[^.]*`<input>`/);
  });

  it('R2: row pieces rest the cursor right of the rows (`cursor.rest`)', () => {
    expect(flat).toContain('`rest`');
    expect(flat).toMatch(/tick boxes, list rows, sections, a menu pick[^.]*`\{ x: b\.w - 36, y: <the last row's centre \+ 10> \}`/);
  });

  it('R3: every StatusPill in an example is conditional on the copy\'s status text; no status → no pill', () => {
    const blocks = ruleExamples(rule);
    let pills = 0;
    for (const b of blocks) {
      const all = [...b.matchAll(/<StatusPill\b[^>]*label=\{texts\.(\w+)[^}]*\}/g)];
      pills += all.length;
      for (const m of all) {
        // the pill is drawn only when its text is set: `texts.<key> ? … <StatusPill … label={texts.<key>} … : undefined`
        expect(b, m[1]).toMatch(new RegExp(`texts\\.${m[1]} \\? [\\s\\S]*?<StatusPill[^>]*label=\\{texts\\.${m[1]}\\}[\\s\\S]*?: undefined`));
        expect(b).not.toContain(`label={texts.${m[1]} ?? ''}`);
      }
      // Task 14: the head row's pill is HeadRow's `pill`, under the same condition: `pill={texts.<key> ? { label: texts.<key>, … } : undefined}`
      const head = [...b.matchAll(/\bpill=\{texts\.(\w+) \? \{ label: texts\.(\w+)\b[^}]*\} : undefined\}/g)];
      pills += head.length;
      for (const m of head) expect(m[2], 'the condition and the label are the same text').toBe(m[1]);
      expect(b).not.toMatch(/\bpill=\{\{/);
    }
    expect(pills).toBeGreaterThanOrEqual(2);
    expect(flat).toContain("with no status in the copy the outcome is the control's own new state (switch on, field filled, row open, headline changed), never a pill");
  });

  it('R3: type ends on the typed value, no send or submit press, no button the copy does not name', () => {
    expect(row('type')).toMatch(/ends on the typed value: no send or submit press, no button the copy does not name/);
  });

  // fix round 1 (review minor 9): the caret blinks while typing
  it('the type row: the caret blinks while typing, 15 frames on, 15 off', () => {
    expect(row('type')).toContain('`caret` blinking while typing: 15 frames on, 15 off');
  });

  it('R5: switching tabs redraws a small view under KitTabs', () => {
    expect(flat).toMatch(/under `KitTabs` a small view \(2 rows or a few bars\) shows the first tab's sample content and crossfades \(≤ 8 frames\) to the picked tab's on its `done`/);
  });

  it('R6: a menu pick never dims the card', () => {
    expect(flat).toContain("after a menu pick the menu closes and the picked action shows on its item (a row state, a chip or the result card); the card's content never fades, dims or dismisses");
  });

  it('R8: nothing is selected before the press', () => {
    expect(flat).toContain('nothing is selected before the press');
    expect(flat).toMatch(/`OptionChips` and `ListRows` take `selected` from the point's `done`/);
  });

  // Controller ruling on the 9i report's concern 3: the rule's own precedence (3) agrees with R7 (the moderator's LARGE
  // line): a copy naming the IONOS product the moment happens in is its main frame; abstract → floating only without one.
  it('R7: precedence (3): the product the moment happens in picks the main frame; an abstract source floats only without one', () => {
    const s2 = flat.slice(flat.indexOf('## 2. How the copy becomes the moment'), flat.indexOf('## 3. The slots'));
    // fix round 1 (review minors 2 and 3): "IONOS product" in the second clause; canvas SIZES, the phone frame stays
    expect(s2).toContain('(3) a copy naming the IONOS product the moment happens in ("in Ihrer Managed Nextcloud", "im Webmail") is the main frame with its app (`AppDashboard`, `MailPanes`) on every canvas size; a phone or mobile app the copy names stays the phone frame; an abstract source is floating elements only when no IONOS product is named.');
    expect(flat).not.toContain('a named IONOS product whose moment is an abstract source is floating elements');
  });

  it('R9: the person\'s bubble is the copy\'s request verbatim; the AI reply the copy\'s words', () => {
    // Task 9j J2 moved the clamps (3 + 2 lines) and the 8 px stack: pinned below
    expect(flat).toContain("the person's bubble is the copy's quoted request verbatim (never shortened or paraphrased)");
    expect(flat).toMatch(/the AI reply \(`lines=\{2\}`\) is the copy's own outcome words[^.]*never an invented success sentence/);
    // the round-1 cap that made the generator shorten the request is gone
    expect(flat).not.toContain('each ≤ 40 characters');
  });
});

// Task 9j (user, 2026-12-09, on the prod replays: the card fits its content, nothing cropped; no colourful placeholders):
// J1 the FocusCard grows within the canvas, J2 every card keeps its head row and a chat shows its copy whole, J3 the
// placeholders are neutral. Each pinned so a ruling cannot silently fall out of the rule.
describe('Task 9j rulings in the rule', () => {
  const rule = readFileSync(RULE, 'utf8');
  const flat = rule.replace(/\s+/g, ' ');
  it('J1: the FocusCard fits its content and grows within the canvas; the slot is no maximum', () => {
    // 9j fix (controller ruling on concern 4): `b.h` is the slot's height again; the card grows past it within the canvas
    expect(flat).toContain('`FocusCard` (padding 20, gap 12) fits its content: it grows to hold its head row and one block, past `height={b.h}` (the slot\'s) within the canvas; MomentLayout keeps it on its slot.');
    for (const gone of ['hugs its content up to the slot', 'never a taller card', 'is its maximum; more is clipped', 'is the most it can grow']) expect(flat, gone).not.toContain(gone);
  });
  it('J2: every card has the head row; list rows and sections no longer replace it; the block starts at y 68', () => {
    expect(flat).toContain('Every card has the head row, then its block.');
    expect(flat).toContain("keep the head row (a dropdown's `MoreButton` at its end). Caps: 3 menu options or suggestions; 3 rows, tick boxes or sections in 335 × 206 (2 when the picked row opens), 2 in 300 × 150.");
    expect(flat).toContain('the block starts at y 68 under the head row;');
    for (const gone of ['which replace it (starting at y 20)', 'a chat without the head row', 'y 20 without']) expect(flat, gone).not.toContain(gone);
  });
  it('J2: a chat: the request verbatim on up to 3 lines, the reply on up to 2, an 8 px stack; no fit arithmetic', () => {
    expect(flat).toContain("A chat: the two bubbles in one `div` (`display: 'flex'`, `flexDirection: 'column'`, `gap: 8`); the person's bubble is the copy's quoted request verbatim (never shortened or paraphrased), `lines={3}`; the AI reply (`lines={2}`) is the copy's own outcome words");
    expect(flat).toContain('The clamps only stop runaway text: a normal quote shows whole.');
    for (const gone of ['62 + 4 + 43', "of the card's 110", '43px one line', '`lines={1}`', 'the clamp\'s ellipsis is the only cut']) expect(flat, gone).not.toContain(gone);
  });
  it('J3: placeholders are neutral grey; colour only from real photos and the brand\'s controls and accents', () => {
    expect(flat).toContain("the rest bars; placeholders are neutral grey (colour only from real photos and the brand's controls and accents).");
  });
});

// Task 9j J2 (replacing the 9i fix round's "must fit 150/206" arithmetic): the chat card grows to its head row + the two
// bubbles; a bubble's height is its vertical padding plus `lines` × its line height (the clip box's headroom and trim
// margins cancel). At the clamps (3 + 2 lines) the card's content fits the band of every arrangement (a chat card has the
// badge and no result card); on the board family (≥ 1.9 : 1, band 233) the whole card is 6 px taller than the band, which
// the overflow guard takes from the card's bottom padding (20), never from the text.
describe('the chat card fits its content (Task 9j J2)', () => {
  const rule = readFileSync(RULE, 'utf8').replace(/\s+/g, ' ');
  const px = (v: unknown) => (v === undefined ? 0 : parseFloat(String(v)));
  const bubbleH = (from: 'self' | 'ai', lines: number) => {
    const root = ChatBubble({ from, text: 'Welche .de-Domains mit dem Wort Bäckerei sind noch frei?', maxWidth: 260, lines, shimmer: 0 }) as StyledEl;
    const st = (n: StyledEl) => (n.props.style ?? {}) as Record<string, unknown>;
    const [padY] = String(st(root).padding).split(' ').map(px);
    const text = walk(root).find((n) => n.props.lang !== undefined)!;
    const clip = walk(root).find((n) => Array.isArray(n.props.children) ? false : n.props.children === text)!;
    expect(st(text).WebkitLineClamp).toBe(lines);
    // the clip box's margins and the text's trim cancel (R8's HEADROOM / TRIM), so the box is the lines
    expect(px(st(clip).paddingTop) + px(st(clip).marginTop) + px(st(clip).marginBottom) + px(st(text).marginBottom)).toBe(0);
    return 2 * padY! + lines * px(st(text).lineHeight);
  };
  const card = FocusCard({ ai: true, width: 300, height: 150 }) as StyledEl;
  const cardGap = px((card.props.style as Record<string, unknown>).gap);
  const lines = (who: 'request' | 'reply') => Number((who === 'request'
    ? /the person's bubble is the copy's quoted request verbatim \([^)]*\), `lines=\{(\d)\}`/
    : /the AI reply \(`lines=\{(\d)\}`\)/).exec(rule)?.[1]);
  const stackGap = () => Number(/A chat: the two bubbles in one `div` \([^)]*`gap: (\d+)`\)/.exec(rule)?.[1]);
  const chat = (req: number, rep: number) => 2 * FOCUS_PADDING + 36 + cardGap + bubbleH('self', req) + stackGap() + bubbleH('ai', rep);
  const bands = (['floating', 'frame', 'phone'] as const).flatMap((k) => MOMENT_FAMILIES.map((fam) => {
    const a = MOMENT_ARRANGEMENTS[k][fam];
    return { name: `${k}/${fam}`, fam, h: a.board.h - 16 - 16 - 20 }; // the badge, no result card
  }));
  it('a bubble is 43 px for one line, 62 for two, 81 for three', () => {
    expect([bubbleH('ai', 1), bubbleH('self', 1), bubbleH('self', 2), bubbleH('self', 3)]).toEqual([43, 43, 62, 81]);
  });
  it('the rule\'s clamps and stack: the request 3 lines, the reply 2, 8 px apart', () => {
    expect([lines('request'), lines('reply'), stackGap()]).toEqual([3, 2, 8]);
  });
  it('at the clamps the content fits every band; the whole card all but the board family\'s, by its padding there', () => {
    const big = chat(lines('request'), lines('reply'));
    expect(big).toBe(239);
    for (const b of bands) {
      expect(big - FOCUS_PADDING, b.name).toBeLessThanOrEqual(b.h); // the text and the bubbles never clip
      if (b.fam !== 'board') expect(big, b.name).toBeLessThanOrEqual(b.h);
      else expect([b.h, big - b.h], b.name).toEqual([233, 6]);
    }
    // the prod replays' copy (a two-line request, a one-line reply) fits every band whole, with the head row
    const usual = chat(2, 1);
    expect(usual).toBe(201);
    for (const b of bands) expect(usual, b.name).toBeLessThanOrEqual(b.h);
    // not vacuous: it no longer fits the slot (150), which J1 lets the card grow past
    expect(usual).toBeGreaterThan(150);
  });
});

// Task 9k K1 (the 12 prod replays on r4: "Weiter", "Bereitstellen", "Prüfen", "Registrieren" pressed on copies that name
// no action — the old fallback "none fits: a press" forced a verb the copy lacks): a copy with no action the reader
// performs is a SHOW moment — the claim card (the object's head row, the copy's claim as the l pill), no button, no cursor,
// no invented verb; a press only when the copy names the verb. Each pinned so the ruling cannot silently fall out.
describe('Task 9k rulings in the rule', () => {
  const rule = readFileSync(RULE, 'utf8');
  const flat = rule.replace(/\s+/g, ' ');
  const section = (n: number) => flat.slice(flat.indexOf(`## ${n}. `), flat.indexOf(`## ${n + 1}. `));
  const s3 = section(3);
  const row = (name: string) => new RegExp(`\\| ${name} \\| ([^|]+) \\| ([^|]+) \\|`).exec(s3);
  it('K1: the interaction paragraph: a press only for the copy\'s verb; no action is a show moment; the old fallback is gone', () => {
    expect(s3).toContain("The interaction is the one the copy's action names (an action no row fits: a press, labelled with the copy's verb as written);");
    // Illustration movements (Task 7 fix round 1, review Important 1): K1's guarantees hold for every copy with no action;
    // the claim card is the show moment only without a movement (precedence 4: a pure claim plays the movement it implies)
    // Task 10: the movement half sits in an `omit: hybrid` block of its own (a hybrid's codegen never reads it); the marker
    // lines between are dropped by every reader
    const read = s3.replace(/ ?<!-- \/?omit[^>]*--> ?/g, ' ');
    expect(read).toContain('A copy that names no action the reader performs never gets a button, a cursor or a verb the copy does not say: with no `movement:` it is a show moment (the first row). With a `movement:` such a copy plays the movement its claim implies (section 2)');
    expect(flat.replace(/ ?<!-- \/?omit[^>]*--> ?/g, ' ')).toContain("With a `movement:` no claim card: the movement its claim implies plays on that object, the claim its end state's pill (`protect`'s verdict, `grow`'s figure).");
    expect(flat).not.toContain('none fits: a press');
  });
  it('K1: the table\'s first row is the show moment: the claim card, the claim verbatim on the l pill, no cursor', () => {
    const show = row('show \\(no action\\)');
    expect(show, 'the show row').not.toBeNull();
    expect(show![1]).toBe('none: a claim, a feature, a number');
    expect(show![2]).toBe('the claim card: the copy\'s claim (a stated number too) verbatim as `StatusPill size="l" tone="success"`; a stated progress `KitProgress`; no cursor');
    // it is the first row, before press
    expect(s3.indexOf('| show (no action) |')).toBeLessThan(s3.indexOf('| press |'));
  });
  it('K1: no cursor on a show moment; a button only for the copy\'s verb; the plan sentence carries the claim', () => {
    expect(section(5)).toContain('an AI block, a chat, a show moment and the prompt layout have none.');
    // Task 14 (spec Addendum B, item 5: a switch labelled "einrichten"): a control's label is the copy's phrase for it
    expect(section(6)).toContain("A control's label is the copy's own phrase for it, never a bare verb or fragment: a switch names the setting it turns on, a button the copy's verb phrase as written (its own form: no synonym, participle or status), quoted in the sentence; no verb in the copy, no button (a show moment).");
    const s10 = section(10);
    expect(s10).toContain('a show moment as the claim card showing "<the copy\'s claim>"');
    expect(s10).toContain("`labels`: section 6's verbatim words (a control's phrase, a show moment's claim);");
    // Task 14 (item 4: a whole copy sentence as the result card's subtitle): its words are few
    expect(section(6)).toContain("the result card's title and subtitle (the body's outcome phrase, split at its natural break; each ≤ ~5 words, never a whole sentence)");
    expect(s10).toContain('`<result>`: `the result card "<title>" / "<subtitle>"`, floating only, each ≤ ~5 of the copy\'s words, never a whole sentence.');
  });
  it('K1: a show-moment example: the claim on the l pill, no button, no cursor', () => {
    const show = ruleExamples(rule).filter((b) => b.includes('size="l"'));
    expect(show).toHaveLength(1);
    const b = show[0]!;
    expect(b).toMatch(/<StatusPill tone="success" size="l" label=\{texts\.claim\} \/>/);
    expect(b).toContain('marker="none"');
    for (const gone of ['IllustrationButton', 'cursor=', 'useMomentCursor', 'act:']) expect(b, gone).not.toContain(gone);
    // the claim fades in at 25–40 % (section 5: a claim's pill), through a wrapping div
    expect(b).toContain('[0.25 * d, 0.4 * d]');
  });
});

// Task 12 fix round 1 (review Minor 1 = F1; e2e mv-p14b-ionos-b0eb13e3 = F3): wherever an IONOS SubContentCard holds an
// icon row, the rules make it the template's `row` (a codegen row of its own kept the white-on-light glyph), and the row's
// glyph is a plain one, never an `ai-*` (the context is where the moment starts; the large AI rule allows one marker).
// Codegen's text only: the planner never reads it (`omit: planner`), a hybrid's context is its photo (`omit: hybrid`).
describe('Task 12 fix round 1: an icon row is always `row`, its glyph plain', () => {
  const SMALL = resolve(TEMPLATES, '../../../uds-wireframe/rules/ionos/small-format.md');
  const flat = (t: string) => t.replace(/\s+/g, ' ');
  /** The text of every `<!-- omit: … -->` block whose targets include all of `targets`. */
  const omitted = (t: string, targets: string[]) => [...t.matchAll(/<!-- omit: ([^>]*?) -->\n([\s\S]*?)<!-- \/omit -->/g)]
    .filter((m) => targets.every((x) => m[1]!.split(/,\s*/).includes(x))).map((m) => flat(m[2]!)).join(' ');
  const AI_ICON = /icon\/system\/(?:[\w]+-)*ai(?:-[\w]+)*'/;
  it('large: the context and a `place` piece with an icon row are `row`; never an own icon row, an icon colour or an ai-* glyph', () => {
    const rule = readFileSync(RULE, 'utf8');
    const codegen = omitted(rule, ['planner', 'hybrid']);
    expect(codegen).toContain('Any IONOS card with an icon row (the context card, a `place` piece) is `SubContentCard`\'s `row`: never your own icon row or an icon colour.');
    const s3 = flat(rule.slice(rule.indexOf('## 3. The slots'), rule.indexOf('## 4. The composition')));
    expect(s3).toMatch(/\| `SubContentCard tone="light" row=\{\{ icon, title, meta \}\}`: ONE row the template draws and colours \(`icon` a plain filled glyph's svgData, never an `ai-\*` one or a colour\)/);
  });
  it('small: the pieces table makes an icon row `row` (the key moment\'s context card, a piece), its glyph plain', () => {
    const rule = readFileSync(SMALL, 'utf8');
    const row = flat(rule).match(/\| `SubContentCard` \| ([^|]+) \|/)![1]!;
    expect(row).toContain('an icon row (a glyph beside words or bars: the key moment\'s context card, a piece) is always `row` (`{ icon, title?, meta? }`, a plain glyph, never `ai-*`): the template draws and colours it, never your own row or an icon colour');
    // the pieces table is codegen's (section 5 is `omit: planner`)
    expect(omitted(rule, ['planner'])).toContain(row.slice(0, 60));
  });
  it('every example\'s context icon is a plain glyph (the matcher catches ai-* names)', () => {
    expect(AI_ICON.test("from '@ionos-web-design-system/icon/system/filled-ai-phone'")).toBe(true);
    expect(AI_ICON.test("from '@ionos-web-design-system/icon/system/filled-envelope-ai'")).toBe(true);
    expect(AI_ICON.test("from '@ionos-web-design-system/icon/system/filled-mail'")).toBe(false);
    const blocks = ruleExamples(readFileSync(RULE, 'utf8'));
    const icons = blocks.flatMap((b) => [...b.matchAll(/^import \{ svgData as icon \} from '[^']+';$/gm)].map((m) => m[0]));
    expect(icons.length).toBeGreaterThanOrEqual(3);
    for (const i of icons) expect(AI_ICON.test(i), i).toBe(false);
  });
});

// Task 15 (spec Addendum B 2026-12-14, item 2; prod a11cef04 typed the URL its copy names, "Einfach Website-URL eingeben",
// the branch drew the ticks only): set-up opens on the input the copy names. Its value types into a TextField in the
// focused card, the steps tick under it, the done word lands as the pill; no input named: today's checklist alone.
describe('Task 15: set-up opens on the input the copy names', () => {
  const WIREFRAME = resolve(TEMPLATES, '../../../uds-wireframe/rules');
  const rule = readFileSync(RULE, 'utf8');
  const movements = readFileSync(join(WIREFRAME, 'shared', 'movements.md'), 'utf8');
  const smallMotion = readFileSync(join(WIREFRAME, 'ionos', 'small-format-motion.md'), 'utf8');
  /** `id`'s row of the first `| Movement |` table under `## <heading>`, by column name. */
  const row = (text: string, heading: string, id: string): Record<string, string> => {
    const lines = text.slice(text.indexOf(`\n## ${heading}\n`)).split('\n');
    const head = lines.findIndex((l) => l.startsWith('| Movement |'));
    const cells = (l: string) => l.trim().slice(1, -1).split('|').map((c) => c.trim());
    const names = cells(lines[head]!);
    const mine = lines.slice(head + 2).find((l) => l.startsWith(`| \`${id}\` |`));
    return mine ? Object.fromEntries(cells(mine).map((c, i) => [names[i]!, c])) : {};
  };
  const blocks = ruleExamples(rule);
  const SHAPES = [[1280, 549], [1280, 720], [1024, 768], [1080, 1080], [720, 1280]] as const;
  const at = blocks.findIndex((b) => b.includes('movement="set-up"'));
  const example = blocks[at] ?? '';
  const TEXTS = {
    item: 'Einrichtung', detail: 'Praxis Dr. Schmidt', input: 'praxis-dr-schmidt.de',
    stepA: 'Leistungen erfasst', stepB: 'Öffnungszeiten erfasst', status: 'Bereit',
  };

  it('the movements row (every brand\'s planner): the named input types into a field first, its value the first word; none named: the checklist alone', () => {
    const r = row(movements, 'Movements', 'set-up');
    expect(Object.keys(r)).toHaveLength(4);
    expect(r['Start → end']).toBe("the input the copy names (a URL, a domain, a name) types into a field above a short checklist; none named: the checklist alone → the checklist ticks itself, ends on the copy's done word, in its language");
    // fix round 1 (R2): the value fits the field (≤ ~28 characters; the narrowest field is pinned below)
    expect(r['Real words (`words:`, in this order)']).toBe("the input's value first (≤ ~28 characters) when the copy names one (then 2 steps), else 2–3 steps; then the done word last (one check row per step; the input is its field, the done word the pill, never a row)");
    // brand-neutral: every brand's planner reads it; no template piece, no brand
    for (const c of Object.values(r)) expect(c).not.toMatch(/`[A-Z]\w+`|IONOS|STRATO|TextField|focus/);
    expect(row(movements, 'Stills', 'set-up').Still).toBe('the input\'s value in its field above the list (when the copy names one), the list ticked, its last tick mid-way');
  });

  it('the recipes: IONOS large and small type the named input into a TextField first, then the CheckRows tick; other brands keep theirs', () => {
    const r = row(movements, 'Recipes', 'set-up');
    // fix round 1 (R1): with a typed input the done word is the outcome: no result card (the card fits its band, below)
    expect(r['IONOS large']).toBe("no context: in the `FocusCard`, a named input's value types into a `TextField`, then `CheckRows` (2–3) tick themselves under it, no cursor; the done word as `StatusPill`; with an input no result card");
    expect(r['IONOS small']).toBe("key moment: in the focused card, a named input's value types into a `TextField`, then `CheckRows` tick themselves under it, top to bottom; the done word as `StatusPill`");
    // other brands: out of scope (spec Addendum B), their cells as before
    expect(r['Other brands, small']).toBe('state, **station**: the step rows\' checks appear in turn, then the done word');
    expect(r['Other brands, large']).toBe('floating, card at the frame\'s top-right corner: `KitCheckbox` rows flip in turn (state flip), `KitProgress` fills, the done word as `KitPill`');
    expect(row(smallMotion, '5. Beats per movement', 'set-up')['The moment']).toBe("a named input's value types into its `TextField` first (~2 frames a character); then `CheckRows` tick top to bottom, 5–8 frames apart; the done word's `StatusPill` lands last");
  });

  it('the large rule: one `set-up` section, codegen\'s only; its example types the named input into a TextField before the CheckRows', () => {
    const s = rule.indexOf('\n### `set-up`\n');
    expect(s).toBeGreaterThan(0);
    // inside an `omit: planner, hybrid` block: the planner never reads it, a hybrid keeps today's rules (agent-svc's slice
    // also drops every per-movement section from a render that carries no movement)
    expect(rule.lastIndexOf('<!-- omit: planner, hybrid -->', s)).toBeGreaterThan(rule.lastIndexOf('<!-- /omit -->', s));
    expect(ruleExamples(rule.slice(s, rule.indexOf('<!-- /omit -->', s)))).toEqual([example]);
    // fix round 1 (R3): no prose of its own — the recipe cell and the Movements row say it (one home per fact)
    expect(rule.slice(s, rule.indexOf('```tsx', s)).trim()).toBe('### `set-up`');
    expect(example).toContain('<MomentLayout layout="floating" movement="set-up" transparent={transparent} context={() => null}');
    const card = example.slice(example.indexOf('<FocusCard'), example.indexOf('</FocusCard>'));
    expect(card).toMatch(/\{texts\.input \? <TextField value=\{/);
    expect(card.indexOf('<TextField')).toBeLessThan(card.indexOf('<CheckRows'));
    // the find recipe's typing: no cursor, no click
    for (const gone of ['cursor=', 'useMomentCursor', 'act:', 'SubContentCard']) expect(example, gone).not.toContain(gone);
  });

  it('rendered: the value types into the field first, then the steps tick under it, the done word lands last as the pill', async () => {
    const Example = await runExample(wrapExample(example, at));
    const d = clock.durationInFrames;
    const card = (frame: number, texts: Record<string, string> = TEXTS) => {
      clock.frame = frame;
      const layout = Example({ texts }) as ReactElement<{ focus: (b: { w: number; h: number }) => ReactElement }>;
      const nodes = walk(layout.props.focus({ w: 291, h: 243 }));
      const index = (type: unknown) => nodes.findIndex((n) => n.type === type);
      const field = nodes[index(TextField)]?.props as { value: string; caret?: boolean } | undefined;
      const checks = nodes[index(CheckRows)]!.props as unknown as { rows: string[]; checked: boolean[] };
      const pill = (nodes[index(HeadRow)]!.props as { pill?: { label: string; shown: number } }).pill;
      return { field, checks, pill, fieldFirst: index(TextField) >= 0 && index(TextField) < index(CheckRows) };
    };
    const frames = Array.from({ length: d }, (_, f) => ({ f, ...card(f) }));
    const whole = frames.find((x) => x.field!.value === TEXTS.input)!.f;
    for (const x of frames) {
      expect(x.fieldFirst, `frame ${x.f}`).toBe(true);
      expect(TEXTS.input.startsWith(x.field!.value), `frame ${x.f}: "${x.field!.value}"`).toBe(true);
      expect(x.checks.rows).toEqual([TEXTS.stepA, TEXTS.stepB]); // the input is its field, the done word the pill: no rows
      // no tick before the value is whole; the ticks top to bottom; the pill only after the last
      if (x.f < whole) expect(x.checks.checked.some(Boolean), `frame ${x.f}`).toBe(false);
      expect(x.checks.checked).toEqual([...x.checks.checked].sort((a, b) => Number(b) - Number(a)));
      if (!x.checks.checked.every(Boolean)) expect(x.pill!.shown, `frame ${x.f}`).toBe(0);
    }
    // the start is in place as the card lands (an empty field); it types 30–60 %, the pill landed by 60 %
    expect(card(Math.round(0.25 * d)).field!.value).toBe('');
    expect(whole).toBeGreaterThan(0.3 * d);
    const ends = frames.find((x) => x.pill!.shown === 1)!.f;
    expect(ends).toBeLessThanOrEqual(0.6 * d);
    expect(card(d - 1)).toMatchObject({ field: { value: TEXTS.input }, checks: { checked: [true, true] }, pill: { label: 'Bereit', shown: 1 } });
    // the ticks are 5–8 frames apart; the caret blinks while typing (15 frames on, 15 off) and is gone once it is whole
    const tick = (i: number) => frames.find((x) => x.checks.checked[i])!.f;
    expect(tick(1) - tick(0)).toBeGreaterThanOrEqual(5);
    expect(tick(1) - tick(0)).toBeLessThanOrEqual(8);
    const typing = frames.filter((x) => x.f < whole);
    expect(new Set(typing.map((x) => !!x.field!.caret))).toEqual(new Set([true, false]));
    // its blink starts with the typing: the caret shows while the characters appear (an off phase there hid it)
    expect(typing.filter((x) => x.field!.value !== '').every((x) => x.field!.caret), 'the caret while it types').toBe(true);
    expect(frames.filter((x) => x.f >= whole).every((x) => !x.field!.caret)).toBe(true);
    // on the canvas: the value, then the steps under it, each once
    clock.frame = d - 1;
    const html = renderToStaticMarkup(createElement(Example, { texts: TEXTS }));
    const pos = [TEXTS.input, TEXTS.stepA, TEXTS.stepB].map((w) => html.indexOf(w));
    expect(pos.every((p) => p > 0)).toBe(true);
    expect(pos).toEqual([...pos].sort((a, b) => a - b));
    for (const w of Object.values(TEXTS)) expect(html.split(w).length - 1, w).toBe(1);
    // no input named: today's checklist alone, ticking from 30 %
    const { input: _input, ...plain } = TEXTS;
    const none = Array.from({ length: d }, (_, f) => card(f, plain));
    expect(none.every((x) => x.field === undefined)).toBe(true);
    expect(none[d - 1]!.checks.checked).toEqual([true, true]);
    const first = none.findIndex((x) => x.checks.checked[0]);
    expect(first).toBeGreaterThan(0.3 * d);
    expect(first).toBeLessThan(0.45 * d);
  });

  // The card grows by the field row (Task 14's rule: it hugs its content, nothing clips). Set-up's preset keeps no context,
  // so the clearance checks have nothing to clear; what can go wrong is the card's height in its band. The head row, the
  // field and its two steps (the words' cap with an input) under the block's gap fit set-up's band whole on every canvas
  // shape, with or without the badge, the pill inline or on its own line. Fix round 1 (R1): a set-up with a typed input
  // takes no result card (its done word is the pill), so no result card's hang takes from the band.
  it('the set-up card with a typed input fits its band on every canvas shape (no result card)', () => {
    const gap = (el: unknown) => Number(((el as StyledEl).props.style as Record<string, unknown>).gap);
    const cardGap = gap(FocusCard({ ai: false, width: 300, height: 150 }));
    const block = Number(/<div style=\{\{ display: 'flex', flexDirection: 'column', gap: (\d+) \}\}>\n\s*\{texts\.input \?/.exec(example)?.[1]);
    expect([cardGap, block]).toEqual([12, 12]);
    expect(example).not.toMatch(/\bresult=|ResultCard/);
    const M = INTERACTION_METRICS;
    const height = (steps: number, wrapped: boolean) => 2 * FOCUS_PADDING + HEAD_ROW_HEIGHT + (wrapped ? HEAD_PILL_LINE : 0)
      + cardGap + M.textField + block + steps * M.checkRow + (steps - 1) * M.checkGap;
    expect([height(2, false), height(2, true)]).toEqual([190, 222]);
    for (const [w, h] of SHAPES) {
      const p = momentPlacement('floating', w, h, undefined, 'set-up');
      for (const badge of [false, true]) {
        const b = momentFocusBand(p.arrangement, { badge, result: false });
        expect(height(2, true), `${w}x${h}${badge ? ' badge' : ''}`).toBeLessThanOrEqual(b.bottom - b.top);
      }
    }
  });

  // Fix round 1 (R2): the words cap the typed value at ~28 characters so the field shows it whole, never scrolled (a
  // longer value keeps its tail and cuts its start). The narrowest set-up fields: IONOS large's slot on every canvas shape
  // (a 4:3 or square canvas takes set-up's own, wider focus) and IONOS small's key-moment card (the rule's table). The
  // field's text room: its width less its border (1 + 1), `--space-3` padding each side (16: the comfortable platform,
  // the render's default) and the caret (2 + its 1 px margin); the value measured at 600, above TextField's 500.
  it('the narrowest set-up field shows a 28-character value whole', () => {
    const values = ['www.zahnarztpraxis-wagner.de', 'praxis-dr-mueller-hamburg.de'];
    expect(values.map((v) => v.length)).toEqual([28, 28]);
    const room = (card: number) => Math.min(card - 2 * FOCUS_PADDING, INTERACTION_CONTENT_W) - 2 - 2 * 16 - 3;
    const whole = (card: number, name: string) => {
      for (const v of values) expect(fits(textWidth(v, 13, 600), room(card)), `${name}: "${v}"`).toBe(true);
    };
    for (const [w, h] of SHAPES) whole(momentPlacement('floating', w, h, undefined, 'set-up').arrangement.focus!.w, `${w}x${h}`);
    const small = /^\| `set-up` \| \d+% × \d+% \((\d+) × \d+\),/m.exec(readFileSync(join(WIREFRAME, 'ionos', 'small-format.md'), 'utf8'));
    expect(small, 'the IONOS small key-moment row').not.toBeNull();
    whole(Number(small![1]), 'IONOS small key moment');
    // not vacuous: the pre-fix slot (0.46 of a 4:3 canvas's 448 px safe width, 206 px) cuts it; so does a 40-character value
    expect(fits(textWidth(values[0]!, 13, 600), room(0.46 * 448))).toBe(false);
    expect(fits(textWidth('www.zahnarztpraxis-dr-wagner-koeln.de/abc', 13, 600), room(momentPlacement('floating', 1280, 549, undefined, 'set-up').arrangement.focus!.w))).toBe(false);
  });
});

// Task 17 fix round 1 (review I1 + controller ruling): the rule's gather example as codegen copies it, laid out by Chromium
// (gated, chromium.ts) on the four wide and slim canvases at frames from the items' entrance to the rest: no visible item
// (its opacity above 0) ever crosses the head row's box (disc, title, meta: [data-head-row]); every item starts inside the
// canvas's safe area; at the rest the items are gone and the card is centred. On 720x1280 "Visitenkarten" covered "Alle
// Kontakte" before the fix.
describe.skipIf(!chromiumAvailable())('gather\'s example in Chromium: its items never cross the head row (CHROME_HEADLESS_SHELL, OVERPASS_DIR)', () => {
  const blocks = ruleExamples(readFileSync(RULE, 'utf8'));
  const at = blocks.findIndex((b) => b.includes('movement="gather"'));
  const TEXTS = { overview: 'Alle Kontakte', detail: 'eine Übersicht', itemA: 'Outlook', itemB: 'Visitenkarten' };
  type Box = { x: number; y: number; w: number; h: number };
  // (each item's word, too: whole inside its card — the slim 0.3-wide item ran "Visitenkarten" past its edge)
  const MEASURE = `const r=(e)=>{const b=e.getBoundingClientRect();return{x:b.x,y:b.y,w:b.width,h:b.height}};`
    + `const items=[...document.querySelectorAll('div')].filter((d)=>d.style.zIndex==='6').map((d)=>{const k=d.firstElementChild;`
    + `const word=[...k.querySelectorAll('div')].find((e)=>e.childNodes.length===1&&e.firstChild.nodeType===3);`
    + `return{box:r(k),opacity:Number(getComputedStyle(d).opacity)*Number(getComputedStyle(k).opacity),cut:word?word.scrollWidth-word.clientWidth:-1}});`
    + `let card=document.querySelector('[data-head-row]');while(card&&card.style.zIndex!=='2')card=card.parentElement;`
    + `return{head:r(document.querySelector('[data-head-row]')),items,card:card?r(card):null};`;
  const hits = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  it.each([[1280, 549], [1600, 640], [720, 1280], [600, 1200]] as const)('%ix%i', async (w, h) => {
    expect(at).toBeGreaterThanOrEqual(0);
    const Example = await runExample(wrapExample(blocks[at]!, at));
    Object.assign(clock, { width: w, height: h, durationInFrames: 150 });
    const scale = momentPlacement('floating', w, h, undefined, 'gather').scale;
    const m = 16 * scale;
    let visible = 0;
    for (const frame of [15, 22, 30, 37, 45, 50, 55, 60, 65, 70, 75, 80, 85, 97, 110, 149]) {
      clock.frame = frame;
      const o = layoutInChromium<{ head: Box; items: Array<{ box: Box; opacity: number; cut: number }>; card: Box | null }>(
        renderToStaticMarkup(createElement(Example, { texts: TEXTS })), MEASURE);
      expect(o.items, `frame ${frame}`).toHaveLength(2);
      for (const [i, it] of o.items.entries()) {
        if (it.opacity <= 0.01) continue;
        visible += 1;
        expect(hits(it.box, o.head), `frame ${frame}: item ${i} over the head row`).toBe(false);
        expect(it.cut, `frame ${frame}: item ${i}'s word past its card`).toBe(0);
        if (frame === 45) { // t = 0: where the items start (their entrance done)
          expect(it.box.x, `frame ${frame} item ${i}`).toBeGreaterThanOrEqual(m - 0.5);
          expect(it.box.y).toBeGreaterThanOrEqual(m - 0.5);
          expect(it.box.x + it.box.w).toBeLessThanOrEqual(w - m + 0.5);
          expect(it.box.y + it.box.h).toBeLessThanOrEqual(h - m + 0.5);
        }
      }
      if (frame >= 0.7 * 150) {
        expect(o.items.every((it) => it.opacity <= 0.01), `frame ${frame}: the items gone at the rest`).toBe(true);
        expect(Math.abs(o.card!.x - (w - o.card!.x - o.card!.w)), `frame ${frame}: the card centred`).toBeLessThanOrEqual(0.02 * w);
        expect(Math.abs(o.card!.y - (h - o.card!.y - o.card!.h)), `frame ${frame}: the card centred`).toBeLessThanOrEqual(0.02 * h);
      }
    }
    expect(visible).toBeGreaterThanOrEqual(16); // not vacuous: both items seen over several frames
  }, 300_000);
});
