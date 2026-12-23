import { describe, it, expect, vi } from 'vitest';
import { createElement as h, cloneElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createHash } from 'node:crypto';

// Task 7b (UDS-286 Part 2 live test): at 1280×549 the Editor's service tiles cut words far inside their budget ("Fresh
// Brea…", "Pastries M…" in ia-f3052969, "Innenausb…" in 783cf7c6; 24 is the budget). The cause: `Editor.services[].label`'s
// budget, like every Editor budget, was measured in `frame="app"` (`appFrameSlots.tsx`), while a website builder ships in
// `frame="shell"` (R42), whose work area is the shell's 2 : 1 split beside the sections area: the column is 280 px, not 394,
// so two tiles of 124 px leave a label 68 px beside its glyph (125 in the app frame). Neither the card nor its zone nor the
// photo narrows them: the Editor reads no zone, and the tiles are the same with and without a photo, at 549 and at 720.
// The fix: a row whose label its tile cannot hold on one line at the fit floor drops its glyph discs (fix round 1, R72:
// the row keeps its tiles), so each label takes its tile's whole inner width, wrapping onto two lines where it must
// (hyphenated where a word needs it); the row's height counts the lines. A row whose labels fit is byte for byte as before
// (pinned below).
const clock = vi.hoisted(() => ({ frame: 119, durationInFrames: 120, width: 1280, height: 720 }));
vi.mock('remotion', async (importOriginal) => {
  const { createElement } = await import('react');
  return {
    ...(await importOriginal<typeof import('remotion')>()),
    Img: (p: Record<string, unknown>) => createElement('img', p),
    useCurrentFrame: () => clock.frame,
    useVideoConfig: () => ({
      width: clock.width, height: clock.height, fps: 30, durationInFrames: clock.durationInFrames, id: 'test',
      defaultProps: {}, props: {}, defaultCodec: null, defaultOutName: null, defaultVideoImageFormat: null,
      defaultPixelFormat: null, defaultProResProfile: null,
    }),
  };
});

import { Editor, type EditorProps } from '../../ionos/Editor';
import { CompactFrame } from '../../ionos/compactFrame';
import { AiSuggestion, ControlCard } from '../../ionos/highlightCards';
import { EDITOR_4E85927E } from './appFrameCases';
import { BUDGETS, SLOTS, samples } from './appFrameSlots';
import { appFrameFontsAvailable, layoutInChromium } from './chromium';
import { WHOLE } from './appFrameMeasure';

const html = (el: ReactElement) => renderToStaticMarkup(el);
const sha = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 16);
const FRAMES: Array<[number, number]> = [[0, 1], [10, 120], [37, 120], [48, 120], [62, 120], [74, 120], [119, 120]];
const at = (frame: number, d: number) => { clock.frame = frame; clock.durationInFrames = d; };
const COMPOUNDS = ['Rechenzentrumsstandort', 'Datenschutzgrundverordnung'];
const set = <T,>(a: T[], i: number, v: T) => a.map((x, k) => (k === i ? v : x));

/** The two live-test scenes' pages (ab8 `code/`), as their generated code passed them. */
const BAKERY: Data = {
  product: 'Website Builder', sections: ['Hero slot', 'Fresh Breads', 'Pastries Menu', 'Contact'], selected: 0, publish: 'Publish',
  site: { name: 'Artisan Bakery', headline: 'Fresh Artisan Breads', text: 'Daily sourdough loaves and warm pastries.', cta: 'View menu' },
  services: [{ label: 'Fresh Breads', glyph: 'cart' }, { label: 'Pastries Menu', glyph: 'home' }, { label: 'About Oven', glyph: 'calendar' }],
  theme: ['#0B2A63', '#003D8F'],
};
const JOINERY: Data = {
  product: 'Holzbau Schulz', sections: ['Header', 'Hero-Bereich', 'Leistungen', 'Galerie'], selected: 1, publish: 'Generieren',
  site: { name: 'Meisterbetrieb Schulz', headline: 'Schreinerei & Holzbau', text: 'Massivholzmöbel & Innenausbau nach Maß', cta: 'Projekt anfragen', photo: 'hero.jpg' },
  services: [{ label: 'Möbelbau', glyph: 'home' }, { label: 'Innenausbau', glyph: 'layout' }, { label: 'Referenzgalerie', glyph: 'image' }],
  theme: ['#003D8F', '#0B6E4F'],
};
type Data = Omit<EditorProps, 'width' | 'height'>;

/** The cards the Editor ships with at its corner: the live tests' ControlCard and AiSuggestion with a photo. */
const CARDS: Record<string, ReactElement> = {
  control: h(ControlCard, { title: 'Layout & Stil', label: 'Hero-Bereich anpassen', note: 'Bereit', action: 'Übernehmen', width: 320,
    options: [{ label: 'Blau', colour: '#003D8F' }, { label: 'Natur', colour: '#0B6E4F' }, { label: 'Eiche', colour: '#6B4423' }], selected: 1 }),
  photo: h(AiSuggestion, { label: 'AI Image Generator', title: 'Bakery storefront', text: 'Generated photo ready for the hero section.', action: 'Apply to hero', width: 340, photo: 'bakery.png' }),
};
/** The shipped composition: the Editor in the shell (R42), CompactFrame at the Editor's default size, the card at its
 *  bottom-left corner, on the canvas the clock sets. */
const shipped = (data: Data, card: ReactElement) => h(CompactFrame, {
  corner: 'bottom-left', highlight: { node: card, width: 0, height: 0 },
  children: (w: number, hh: number) => h(Editor, { ...data, frame: 'shell', width: w, height: hh }),
});

describe.skipIf(!appFrameFontsAvailable())('the Editor\'s service tiles show whole words in the shipped composition (Task 7b)', () => {
  const B = BUDGETS['Editor.services[].label']!;
  const labels = (n: number) => [...samples('word', n), ...COMPOUNDS.filter((c) => c.length <= n)];
  const cases: Array<[string, Data, string]> = [
    // the live tests' own words (the narrow work area shows two tiles: the third service is left out, as before)
    ...(['Fresh Breads', 'Pastries Menu'] as const).map((t) => [`ia-f3052969 ${t}`, BAKERY, t] as [string, Data, string]),
    ...(['Möbelbau', 'Innenausbau'] as const).map((t) => [`783cf7c6 ${t}`, JOINERY, t] as [string, Data, string]),
    // the budget's samples in either tile, on both pages
    ...labels(B).flatMap((t, i) => [0, 1].flatMap((k) => [
      [`budget ${i} tile ${k} bakery`, { ...BAKERY, services: set(BAKERY.services!, k, { ...BAKERY.services![k]!, label: t }) }, t],
      [`budget ${i} tile ${k} gallery`, { ...EDITOR_4E85927E, services: set(EDITOR_4E85927E.services!, k, { label: t, glyph: 'layout' }) }, t],
    ] as Array<[string, Data, string]>)),
  ];

  for (const H of [549, 720]) {
    it(`1280×${H}: every label at the budget (${B}) and the live tests' labels show whole, with either card`, () => {
      at(119, 120);
      clock.width = 1280; clock.height = H;
      const texts: Record<string, string> = {};
      const scenes: string[] = [];
      for (const [cardKey, card] of Object.entries(CARDS)) {
        for (const [id, data, t] of cases) {
          const key = `${id} ${cardKey}`;
          texts[key] = t;
          scenes.push(`<div data-scene="${key}" style="position:relative;width:1280px;height:${H}px;overflow:hidden">${html(shipped(data, card))}</div>`);
        }
      }
      clock.height = 720;
      const got = layoutInChromium<{ problems: { scene: string; text: string; why: string }[]; checked: number }>(scenes.join(''), WHOLE);
      expect(got.checked).toBeGreaterThan(scenes.length * 10);
      const bad = got.problems.filter((p) => p.text.replace(/\s+/g, ' ') === texts[p.scene]).map((p) => `${p.scene}: "${p.text}" ${p.why}`);
      expect(bad).toEqual([]);
      // anti-vacuity: each label is drawn (the service row shows, with both its tiles: R72)
      const drawn = layoutInChromium<Record<string, string>>(scenes.join(''), `const o = {};
        for (const sc of document.querySelectorAll('[data-scene]')) o[sc.getAttribute('data-scene')] = sc.querySelector('[data-compact-window]').textContent.replaceAll('\\u00AD', '');
        return o;`);
      const missing = Object.entries(texts).filter(([k, t]) => !drawn[k]!.includes(t)).map(([k]) => k);
      expect(missing).toEqual([]);
    }, 120_000);
  }

  // R72: two labels at the budget at once stay two tiles, each whole, without the glyph discs (the row keeps both)
  for (const H of [549, 720]) {
    it(`1280×${H}: two labels at the budget stay two whole tiles in the shell, their discs dropped`, () => {
      at(119, 120);
      clock.width = 1280; clock.height = H;
      const pairs = [0, 1, 2].map((k) => { const a = samples('word', B, 3); return [a[k]!, a[(k + 1) % 3]!] as const; });
      pairs.push(['Rechenzentrumsstandort', samples('word', B)[0]!]);
      const texts: Record<string, readonly [string, string]> = {};
      const scenes: string[] = [];
      for (const [cardKey, card] of Object.entries(CARDS)) for (const [pk, page] of [['gallery', EDITOR_4E85927E], ['bakery', BAKERY]] as const) {
        pairs.forEach(([a, b], i) => {
          const key = `${pk} ${i} ${cardKey}`;
          texts[key] = [a, b];
          const data = { ...page, services: [{ label: a, glyph: 'home' }, { label: b, glyph: 'layout' }, { label: 'Kontakt', glyph: 'chat' }] };
          scenes.push(`<div data-scene="${key}" style="position:relative;width:1280px;height:${H}px;overflow:hidden">${html(shipped(data, card))}</div>`);
        });
      }
      clock.height = 720;
      const got = layoutInChromium<{ problems: { scene: string; text: string; why: string }[] }>(scenes.join(''), WHOLE);
      const bad = got.problems.filter((p) => texts[p.scene]!.includes(p.text.replace(/\s+/g, ' '))).map((p) => `${p.scene}: "${p.text}" ${p.why}`);
      expect(bad).toEqual([]);
      // the row: two tiles holding the two labels, no glyph disc in it
      const rows = layoutInChromium<Record<string, { tiles: string[]; discs: number }>>(scenes.join(''), `const o = {};
        for (const sc of document.querySelectorAll('[data-scene]')) {
          const page = sc.querySelector('[data-area]');
          const row = [...page.querySelectorAll('div')].find((d) => getComputedStyle(d).maxHeight === '120px');
          o[sc.getAttribute('data-scene')] = row ? { tiles: [...row.children].map((t) => t.textContent.replaceAll('\u00AD', '')), discs: [...row.querySelectorAll('div')].filter((d) => getComputedStyle(d).borderRadius === '999px').length } : { tiles: [], discs: -1 };
        }
        return o;`);
      for (const [key, [a, b]] of Object.entries(texts)) expect(rows[key], key).toEqual({ tiles: [a, b], discs: 0 });
    }, 120_000);
  }

  it('the check can fail: a label four times the budget is cut (two lines of the widest tile cannot hold it)', () => {
    at(119, 120);
    clock.height = 549;
    const t = samples('word', 4 * B)[0]!;
    const m = html(shipped({ ...EDITOR_4E85927E, services: set(EDITOR_4E85927E.services!, 0, { label: t, glyph: 'layout' }) }, CARDS.control!));
    clock.height = 720;
    const got = layoutInChromium<{ problems: { text: string }[] }>(`<div data-scene="x" style="position:relative;width:1280px;height:549px">${m}</div>`, WHOLE);
    expect(got.problems.some((p) => t.startsWith(p.text.replace(/\s+/g, ' ').slice(0, 40)))).toBe(true);
  }, 60_000);
});

// Fix round 1, ruling R71: every Editor page slot's budget holds in the shell too, as it ships (the budgets of `publish`,
// `site.headline`, `site.text` and `site.cta` lowered to the shell's strict lengths, 24 / 38 / 54 / 32): three samples at the
// budget and the long compounds it holds, in the shipped composition with either card, at 1280×549 and 1280×720.
const PAGE_SLOTS = SLOTS.filter((s) => s.id.startsWith('Editor.') && s.id !== 'Editor.code[]');
/** The shell at 1280×549 leaves the hero's line out for room (as the S window does in the app frame). */
const NOT_AT_549 = ['Editor.site.text'];

describe.skipIf(!appFrameFontsAvailable())('every Editor page slot at its budget shows whole in the shell as it ships (Task 7b, R71)', () => {
  for (const H of [549, 720]) {
    it(`1280×${H}: each slot's samples at its budget, with either card`, () => {
      at(119, 120);
      clock.width = 1280; clock.height = H;
      const texts: Record<string, string> = {};
      const scenes: string[] = [];
      for (const [cardKey, card] of Object.entries(CARDS)) for (const sl of PAGE_SLOTS) {
        const n = BUDGETS[sl.id]!;
        [...samples(sl.pool, n), ...COMPOUNDS.filter((c) => c.length <= n && (sl.pool === 'word' || sl.pool === 'phrase'))].forEach((t, i) => {
          const key = `${sl.id}|${i} ${cardKey}`;
          texts[key] = t;
          const el = h(CompactFrame, { corner: 'bottom-left', highlight: { node: card, width: 0, height: 0 },
            children: (w: number, hh: number) => cloneElement(sl.scene(t, w, hh) as ReactElement<{ frame?: string }>, { frame: 'shell' }) });
          scenes.push(`<div data-scene="${key}" style="position:relative;width:1280px;height:${H}px;overflow:hidden">${html(el)}</div>`);
        });
      }
      clock.height = 720;
      const got = layoutInChromium<{ problems: { scene: string; text: string; why: string }[] }>(scenes.join(''), WHOLE);
      const bad = got.problems.filter((p) => { const t = texts[p.scene]!; const bare = p.text.replace(/\s+/g, ' '); return bare === t || (bare.length >= 58 && t.startsWith(bare.slice(0, 50))); })
        .map((p) => `${p.scene}: "${p.text}" ${p.why}`);
      expect(bad).toEqual([]);
      const drawn = layoutInChromium<Record<string, string>>(scenes.join(''), `const o = {};
        for (const sc of document.querySelectorAll('[data-scene]')) o[sc.getAttribute('data-scene')] = sc.querySelector('[data-compact-window]').textContent.replaceAll('\\u00AD', '');
        return o;`);
      const missing = Object.entries(texts).filter(([k, t]) => !(H === 549 && NOT_AT_549.includes(k.split('|')[0]!)) && !drawn[k]!.includes(t)).map(([k]) => k);
      expect(missing).toEqual([]);
    }, 180_000);
  }
});

/** The Editor renders whose labels fit their tiles: byte for byte as before, pinned at FRAMES (taken on loreley 95cdb3a,
 *  before Task 7b): the gallery's page in the shell at the M window on 1280×549 (602 × 380) and on 1280×720, its app frame,
 *  and the live test's joinery page with words that fit. */
const UNCHANGED: Array<[string, () => ReactElement]> = [
  ['Editor shell 602x380', () => h(Editor, { ...EDITOR_4E85927E, frame: 'shell', width: 602, height: 380 })],
  ['Editor app 602x380', () => h(Editor, { ...EDITOR_4E85927E, width: 602, height: 380 })],
  ['Editor shell joinery fits 602x380', () => h(Editor, { ...JOINERY, frame: 'shell', width: 602, height: 380, services: [{ label: 'Möbelbau', glyph: 'home' }, { label: 'Treppen', glyph: 'layout' }] })],
  ['Editor shell joinery fits 602x440', () => h(Editor, { ...JOINERY, frame: 'shell', width: 602, height: 440, services: [{ label: 'Möbelbau', glyph: 'home' }, { label: 'Treppen', glyph: 'layout' }] })],
];
const PINNED: Record<string, string[]> = {
  'Editor shell 602x380': ['b1736c6154de8aab', '4b39d1f526e40f79', 'ed5262e22cbc13cb', 'ea38ca138e588f74', '02ac960ae70f8098', 'b1736c6154de8aab', 'b1736c6154de8aab'],
  'Editor app 602x380': ['44d09e88eb5a6daf', '64d5593819569693', '514822ee1fce34cf', '95dcb0e5293b6de1', 'aecfee2f326d4577', '44d09e88eb5a6daf', '44d09e88eb5a6daf'],
  'Editor shell joinery fits 602x380': ['03eb2b1e6337634b', '1773d81c9e1f84c7', '31763385d0df1d83', '97dcf944569279a2', '61bc8817b07134dc', '03eb2b1e6337634b', '03eb2b1e6337634b'],
  'Editor shell joinery fits 602x440': ['178ec46581ec2d82', '571d19d9a599f1f7', '6b9bc38eb99aa927', '112e9379e53e6e2d', '07c0cb7141c03bdf', '178ec46581ec2d82', '178ec46581ec2d82'],
};

describe('the Editor whose service labels fit is byte for byte as before (Task 7b)', () => {
  it.each(UNCHANGED)('%s: the markup at every pinned frame', (name, el) => {
    const got = FRAMES.map(([f, d]) => { at(f, d); return sha(html(el())); });
    at(119, 120);
    if (process.env.PRINT_PINS) console.log(`  '${name}': ${JSON.stringify(got)},`);
    expect(got).toEqual(PINNED[name]);
  });
});
