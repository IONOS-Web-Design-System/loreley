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
import { compactFrame } from '../../ionos/compactFrame';
import { ControlCard } from '../../ionos/highlightCards';
import { contractTags } from './appFrameSpecs';
import { MOMENT_ARRANGEMENTS, MOMENT_FAMILIES, momentPlacement } from '../../ionos/momentGeometry';
import { fits, textWidth } from '../../ionos/textFit';
import { walk, type StyledEl } from './helpers';
import { chromiumAvailable, layoutInChromium } from './chromium';

// Fix wave W10 (ledger 18): the IONOS large rule's ```tsx examples are the most-copied code in three repos (codegen copies
// them, agent-svc and the moderator quote their names), so they must typecheck against the shipped templates under the
// render workspace's compiler options (agent-svc `template/remotion-starter/tsconfig.json`: strict, Bundler,
// isolatedModules). Each example is wrapped the way codegen writes a composition: the imports its names need (and, Task 12,
// its own icon import; Task 14, the template's `HeadRow`, which replaced the composition's own), `texts: Record<string,
// string>`, the lines before the JSX root (the first line that opens with `<`; 2026-12-17: any root, since frame-choice.md's
// examples open with `<AbsoluteFill`) as the body and the JSX as the return. The files are virtual, placed beside the
// templates, so the real modules resolve; nothing is written to disk.
const HERE = dirname(fileURLToPath(import.meta.url));
const TEMPLATES = resolve(HERE, '../..'); // product-pop-out
const IONOS = join(TEMPLATES, 'ionos');
const VIRTUAL_DIR = join(TEMPLATES, '__rule_examples__');

/** The workspace's compiler options (the render workspace tsconfig). */
const OPTIONS: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
  lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'], jsx: ts.JsxEmit.ReactJSX, strict: true,
  esModuleInterop: true, forceConsistentCasingInFileNames: true, resolveJsonModule: true, skipLibCheck: true,
  isolatedModules: true, noEmit: true,
};
const REMOTION = ['AbsoluteFill', 'Easing', 'interpolate', 'staticFile', 'useCurrentFrame', 'useVideoConfig'];
/** Exported names of a module group (`export function X` / `export const X`). */
const exportsOf = (file: string) =>
  [...readFileSync(join(IONOS, `${file}.tsx`), 'utf8').matchAll(/^export (?:function|const) (\w+)/gm)].map((m) => m[1]!);

export function ruleExamples(rule: string): string[] {
  return [...rule.matchAll(/```tsx\n([\s\S]*?)```/g)].map((m) => m[1]!);
}

/** One example as a composition file: imports for every template name it uses, the composition's own rows, a body. */
export function wrapExample(block: string, i: number): string {
  const lines = block.split('\n');
  const at = lines.findIndex((l) => l.startsWith('<'));
  if (at < 0) throw new Error(`example ${i + 1} has no JSX root (a line that opens with <)`);
  const body = lines.slice(0, at).filter((l) => !l.startsWith('import ') && !l.startsWith('//'));
  // Task 12: an example's own icon import (the context row's `icon`, an svgData glyph) is kept, hoisted with the rest
  const icons = lines.filter((l) => /^import \{ svgData as \w+ \} from '@ionos-web-design-system\/icon\/system\/[\w-]+';$/.test(l));
  const jsx = lines.slice(at).join('\n').trimEnd();
  const used = (n: string) => new RegExp(`\\b${n}\\b`).test(block);
  const own = (n: string) => existsSync(join(IONOS, `${n}.tsx`)) && exportsOf(n).includes(n);
  const named: Record<string, string> = {};
  for (const group of ['siteLayouts', 'interactions', 'parts']) for (const n of exportsOf(group)) named[n] = group;
  named.useMomentCursor = 'MomentCursor';
  named.ShellSite = 'ContainerShell'; // Task 3 / R8: a customer's site in a shell area (frame-choice.md)
  // Task 6d: the app-frame pieces frame-choice.md names (CompactFrame's module is lower-case; ShellPage lives in the shell's)
  named.CompactFrame = 'compactFrame';
  named.ShellPage = 'ContainerShell';
  for (const n of ['AiSuggestion', 'IncomingCall', 'StatusCard', 'ControlCard', 'DomainCard']) named[n] = 'highlightCards';
  named.MobilePage = 'MobileSite';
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
    // a template module is a .tsx, or (Task 3: windowInset) a .ts
    const local = id!.startsWith('../ionos/')
      ? ['tsx', 'ts'].map((ext) => join(IONOS, `${id!.slice('../ionos/'.length)}.${ext}`)).find((f) => existsSync(f)) : undefined;
    mods[id!] = await import(local ?? id!);
  }
  const exports: Record<string, unknown> = {};
  new Function('require', 'exports', js)((id: string) => mods[id], exports);
  return Object.values(exports).find((v) => typeof v === 'function') as ExampleComponent;
}


// 2026-12-17: IONOS large returned to the product-frame rules and `rules/ionos/large-format.md` is gone, so the large rule's
// TSX examples, rulings and Chromium checks that lived here have no source. The helpers above stay and type
// `frame-choice.md`'s examples (Task 3, below). What remains reads the rules that still exist.

describe('Task 3 (2026-12-17), Task 6d: frame-choice.md, the IONOS large frame example', () => {
  const RULE = resolve(TEMPLATES, '../../../uds-wireframe/rules/ionos/frame-choice.md');
  const examples = () => ruleExamples(readFileSync(RULE, 'utf8')).filter((b) => /^<AbsoluteFill/m.test(b));
  const TEXTS = {
    control: 'Arbeitsspeicher', server: 'Cloud Server M', step1: '4 GB', step2: '8 GB', step3: '16 GB', action: 'Übernehmen',
    cpuLabel: 'vCPU', cpu: '4 Kerne', ramLabel: 'RAM', ram: '8 GB', chart: 'CPU-Last · 24 h',
  };

  // Task 6d: the per-shape geometry the examples computed (a 50 / 72 / 116 / 130 % band) is gone. Fix round 1 (R39):
  // `CompactFrame` places a named layout and its card (a phone frame keeps its phone shape), so the one example is a
  // named layout, its words from `texts`, at its corner. Task 6f: and at CompactFrame's default size (M): codegen copied
  // the example's `size={height < 600 ? 'S' : 'M'}` (the Console's small window) onto other layouts (Task 6e, 7 of 13
  // 1280x549 renders); the S window is the Console section's alone (layouts.md).
  it('carries one example: CompactFrame holding the named Console layout and its ControlCard; no geometry or size of its own', () => {
    const [example, ...rest] = examples();
    expect(rest).toHaveLength(0);
    expect(example).toMatch(/<CompactFrame corner="bottom-right" highlight=\{\{ width: 320, height: 170, node: \(\s*<ControlCard /);
    // Task 6h (the 6f review): the whole `<CompactFrame …>` element, its attributes after `highlight={{ … }}` too (a regex
    // up to the first `>` stopped at the card's own `/>`), and only CompactFrame's own attributes (a `size` of a kit piece
    // inside the card is no window size)
    const own = contractTags(example!).filter((t) => t.name === 'CompactFrame');
    expect(own).toHaveLength(1);
    expect(own[0]!.props.map((p) => p.replace(/\?$/, ''))).not.toContain('size');
    const sized = example!.replace(/(<CompactFrame [\s\S]*?\) \}\})>/, '$1 size="S">');
    expect(sized, 'the mutation applies').not.toBe(example);
    expect(contractTags(sized).find((t) => t.name === 'CompactFrame')!.props, 'the check reads past the highlight (it can fail)').toContain('size');
    expect(sized).not.toMatch(/<CompactFrame\b[^>]*\bsize=/); // the old check missed it
    expect(example).not.toContain('useVideoConfig');
    expect(example).toMatch(/\{\(w, h\) => <Console width=\{w\} height=\{h\} /);
    // nothing positions or sizes the frame or the card but CompactFrame
    expect(example).not.toMatch(/position: 'absolute'|left:|top:|Math\.round|scale\(/);
  });

  it('it typechecks against the shipped templates (the render workspace\'s compiler options)', () => {
    const files = Object.fromEntries(examples().map((b, i) => [join(VIRTUAL_DIR, `FrameChoice${i + 1}.tsx`), wrapExample(b, i)]));
    expect(typecheck(files)).toEqual([]);
  }, 60_000);

  it('it is still-safe: no progress of its own, and a one-frame clip renders the animation\'s settled last frame', async () => {
    const saved = { ...clock };
    try {
      for (const [i, block] of examples().entries()) {
        expect(block).not.toMatch(/\b(?:interpolate|spring)\(/);
        const c = await runExample(wrapExample(block, i));
        const html = (frame: number, d: number) => {
          Object.assign(clock, { width: 1280, height: 720, durationInFrames: d, frame });
          return renderToStaticMarkup(createElement(c, { texts: TEXTS }));
        };
        const end = html(149, 150);
        expect(html(0, 1)).toBe(end);
        expect(html(0, 150)).not.toBe(end); // the entrance and the layout's own moment do move (a guard that can fail)
        for (const w of [TEXTS.server, TEXTS.control, TEXTS.cpu, TEXTS.action]) expect(end).toContain(w);
      }
    } finally {
      Object.assign(clock, saved);
    }
  });

  // Fix round 1 (R10) checked that the highlight hangs on the FRAME's corner, never on the canvas (review 1 found it 233 px
  // below the frame on 1080×1080); Task 6d: CompactFrame owns it, at the layout's corner, inside the canvas.
  // Task 6f: the example is a Console at CompactFrame's default size (Task 6h: its intro names no canvas height). Task 6g: the example is
  // rendered as written on every canvas: without `size` CompactFrame gives the Console its own default (S under 600 px
  // high, `Console.compactSize`), and it places the ControlCard by the card's own box (`ControlCard.box`, 185 px drawn for
  // the example's label, slider and action; the example declares 170, the handoff 6f measured).
  type Rect = { x: number; y: number; w: number; h: number };
  const geometry = async (width: number, height: number, size: 'M' | 'S') => {
    const saved = { ...clock };
    try {
      Object.assign(clock, { width, height, durationInFrames: 150, frame: 149 });
      void size;
      const block = examples()[0]!;
      const c = await runExample(wrapExample(block, 0));
      return layoutInChromium<{ frame: Rect; highlight: Rect | null }>(
        `<div id="canvas" style="position:relative;width:${width}px;height:${height}px;overflow:hidden">${renderToStaticMarkup(createElement(c, { texts: TEXTS }))}</div>`,
        `const box = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
         const hl = document.querySelector('[data-compact-highlight]');
         return { frame: box(document.querySelector('[data-compact-window]')), highlight: hl ? box(hl) : null };`);
    } finally {
      Object.assign(clock, saved);
    }
  };
  const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  for (const [width, height] of [[1280, 720], [1080, 1080], [1280, 960], [1920, 640], [1280, 549]] as const) {
    const size = height < 600 ? 'S' : 'M';
    it.skipIf(!chromiumAvailable())(`${width}x${height}: CompactFrame's window (${size === 'M' ? 'M' : 'S'}, the Console's own default), the card straddling its bottom-right by its own box, inside the canvas (Chromium)`, async () => {
      const { frame, highlight } = await geometry(width, height, size);
      const own = ControlCard.box({ title: 'Arbeitsspeicher', label: 'Cloud Server M', steps: ['4 GB', '8 GB', '16 GB'], from: 0, to: 1, action: 'Übernehmen', width: 320 });
      expect(own.height).toBe(185);
      const g = compactFrame(width, height, size, { ...own, corner: 'bottom-right' });
      expect(frame).toEqual({ x: g.frame.x, y: g.frame.y, w: g.frame.w, h: g.frame.h });
      expect(highlight).not.toBeNull();
      expect(overlaps(highlight!, frame)).toBe(true);
      expect(highlight!.x + highlight!.w).toBeGreaterThan(frame.x + frame.w); // it pops out past the frame's right edge
      expect(highlight!.y + highlight!.h).toBeGreaterThan(frame.y + frame.h); // and below its bottom edge
      // a pivot: inside the canvas, CompactFrame's margins (4 % of the width, 6 % of the height)
      expect(highlight!.x).toBeGreaterThanOrEqual(0.04 * width - 0.5);
      expect(highlight!.x + highlight!.w).toBeLessThanOrEqual(0.96 * width + 0.5);
      expect(highlight!.y + highlight!.h).toBeLessThanOrEqual(0.94 * height + 0.5);
    });
  }
});

describe('Task 12 fix round 1: an icon row is always `row`, its glyph plain', () => {
  const SMALL = resolve(TEMPLATES, '../../../uds-wireframe/rules/ionos/small-format.md');
  const flat = (t: string) => t.replace(/\s+/g, ' ');
  /** The text of every `<!-- omit: … -->` block whose targets include all of `targets`. */
  const omitted = (t: string, targets: string[]) => [...t.matchAll(/<!-- omit: ([^>]*?) -->\n([\s\S]*?)<!-- \/omit -->/g)]
    .filter((m) => targets.every((x) => m[1]!.split(/,\s*/).includes(x))).map((m) => flat(m[2]!)).join(' ');
  const AI_ICON = /icon\/system\/(?:[\w]+-)*ai(?:-[\w]+)*'/;
  it('small: the pieces table makes an icon row `row` (the key moment\'s context card, a piece), its glyph plain', () => {
    const rule = readFileSync(SMALL, 'utf8');
    const row = flat(rule).match(/\| `SubContentCard` \| ([^|]+) \|/)![1]!;
    expect(row).toContain('an icon row (a glyph beside words or bars: the key moment\'s context card, a piece) is always `row` (`{ icon, title?, meta? }`, a plain glyph, never `ai-*`): the template draws and colours it, never your own row or an icon colour');
    // the pieces table is codegen's (section 5 is `omit: planner`)
    expect(omitted(rule, ['planner'])).toContain(row.slice(0, 60));
  });
  it('the matcher catches ai-* icon names', () => {
    expect(AI_ICON.test("from '@ionos-web-design-system/icon/system/filled-ai-phone'")).toBe(true);
    expect(AI_ICON.test("from '@ionos-web-design-system/icon/system/filled-envelope-ai'")).toBe(true);
    expect(AI_ICON.test("from '@ionos-web-design-system/icon/system/filled-mail'")).toBe(false);
  });
});

describe('Task 15: set-up opens on the input the copy names', () => {
  const WIREFRAME = resolve(TEMPLATES, '../../../uds-wireframe/rules');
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

});
