import { describe, it, expect, vi } from 'vitest';
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createHash } from 'node:crypto';

// Task 7b fix round 1, ruling R70 (UDS-286 Part 2 live test: "astries Menu" in ia-f3052969 and 783cf7c6, with or without
// a photo): the Editor keeps its words out of the highlight's zone, as Setup, MasterDetail, DomainSearch and the Console do
// (Task 6g, `useHighlightZone`). A bottom-left card reaches 38 % of its width into the window (129 px at 340), past the
// shell's rail and the page column's edge (110 px in, its further-section titles 122 px in); a tall card on a short canvas
// reaches the app frame's sections list; at the code variant's bottom-right corner it reaches the code's long lines. Now
// a further-section title under the card starts past it, a sections row under it is left out (the list ends above it),
// and the code pane ends before a line that would run under it. Where no word lay under the card the render is byte for
// byte as before (pinned below).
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
import { CompactFrame, type Corner, type FrameSize } from '../../ionos/compactFrame';
import { AiSuggestion, ControlCard, StatusCard } from '../../ionos/highlightCards';
import { EDITOR_4E85927E, EDITOR_CODE } from './appFrameCases';
import { appFrameFontsAvailable, layoutInChromium } from './chromium';
import { WHOLE } from './appFrameMeasure';

type Data = Omit<EditorProps, 'width' | 'height'>;
const html = (el: ReactElement) => renderToStaticMarkup(el);
const sha = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 16);
const FRAMES: Array<[number, number]> = [[0, 1], [10, 120], [37, 120], [62, 120], [119, 120]];
const at = (frame: number, d: number) => { clock.frame = frame; clock.durationInFrames = d; };

/** The live test's bakery page (ia-f3052969) and the joinery page (783cf7c6) with service words that fit their tiles. */
const BAKERY: Data = {
  product: 'Website Builder', sections: ['Hero slot', 'Fresh Breads', 'Pastries Menu', 'Contact'], selected: 0, publish: 'Publish',
  site: { name: 'Artisan Bakery', headline: 'Fresh Artisan Breads', text: 'Daily sourdough loaves and warm pastries.', cta: 'View menu' },
  services: [{ label: 'Fresh Breads', glyph: 'cart' }, { label: 'Pastries Menu', glyph: 'home' }, { label: 'About Oven', glyph: 'calendar' }],
  theme: ['#0B2A63', '#003D8F'],
};
const JOINERY: Data = {
  product: 'Holzbau Schulz', sections: ['Header', 'Hero-Bereich', 'Leistungen', 'Galerie'], selected: 1, publish: 'Generieren',
  site: { name: 'Meisterbetrieb Schulz', headline: 'Schreinerei & Holzbau', text: 'Massivholzmöbel & Innenausbau nach Maß', cta: 'Projekt anfragen', photo: 'hero.jpg' },
  services: [{ label: 'Möbelbau', glyph: 'home' }, { label: 'Treppen', glyph: 'layout' }],
  theme: ['#003D8F', '#0B6E4F'],
};
const PAGES: Record<string, Data> = { gallery: EDITOR_4E85927E, bakery: BAKERY, joinery: JOINERY };
const CARDS: Record<string, () => ReactElement> = {
  control320: () => h(ControlCard, { title: 'Layout & Stil', label: 'Hero-Bereich anpassen', note: 'Bereit', action: 'Übernehmen', width: 320, options: [{ label: 'Blau' }, { label: 'Natur' }, { label: 'Eiche' }], selected: 1 }),
  control330: () => h(ControlCard, { label: 'Header', title: 'Farbschema', options: [{ label: 'Hell' }, { label: 'Wald' }, { label: 'Nacht' }, { label: 'Holz' }], selected: 1, width: 330 }),
  ai340: () => h(AiSuggestion, { label: 'KI-Vorschlag', title: 'Angebot nachfassen', text: 'Hannah Schmitt hat seit 9 Tagen nicht geantwortet.', action: 'E-Mail-Entwurf öffnen', width: 340 }),
  photo340: () => h(AiSuggestion, { label: 'AI Image Generator', title: 'Bakery storefront', text: 'Generated photo ready for the hero section.', action: 'Apply to hero', width: 340, photo: 'bakery.png' }),
  statusPhoto: () => h(StatusCard, { title: 'Tobias Richter', line: 'Online gebucht', rows: [{ glyph: 'calendar', text: 'Di., 15. Dez. · 10:00', value: '45 €' }], pill: 'Bestätigt', photo: 'p.png' }),
  deploy: () => h(StatusCard, { glyph: 'globe', title: 'holzwerk-maier.de', line: 'Deployment erfolgreich · vor 12 s', pill: 'Live', width: 300 }),
};
const scene = (data: Data, frame: 'app' | 'shell', card: ReactElement, corner: Corner = 'bottom-left', size?: FrameSize) => h(CompactFrame, {
  corner, ...(size ? { size } : {}), highlight: { node: card, width: 0, height: 0 },
  children: (w: number, hh: number) => h(Editor, { ...data, frame, width: w, height: hh }),
});

/** Every word of the window that lies under the card (a text run's line box against the card's box). */
const UNDER = `
  const out = []; let checked = 0;
  for (const sc of document.querySelectorAll('[data-scene]')) {
    const card = sc.querySelector('[data-compact-highlight]').getBoundingClientRect();
    for (const e of sc.querySelector('[data-compact-window]').querySelectorAll('*')) for (const n of e.childNodes) {
      if (n.nodeType !== 3 || !n.textContent.trim()) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      for (const b of r.getClientRects()) {
        checked += 1;
        if (b.left < card.right - 0.5 && card.left < b.right - 0.5 && b.top < card.bottom - 0.5 && card.top < b.bottom - 0.5) out.push(sc.getAttribute('data-scene') + ': ' + n.textContent.trim().slice(0, 40));
      }
    }
  }
  return { out, checked };`;

describe.skipIf(!appFrameFontsAvailable())('the Editor keeps its words out from under the highlight (Task 7b, R70)', () => {
  it('every page in both frames and the code variant, M and S, at 1280×549 and 1280×720, with each card: no word under it', () => {
    at(119, 120);
    const pages: string[] = [];
    for (const H of [549, 720]) {
      clock.height = H;
      for (const size of [undefined, 'S'] as const) {
        for (const [ck, card] of Object.entries(CARDS)) {
          for (const [pk, data] of Object.entries(PAGES)) for (const frame of ['app', 'shell'] as const) {
            pages.push(`<div data-scene="${H} ${size ?? 'M'} ${ck} ${pk} ${frame}" style="position:relative;width:1280px;height:${H}px">${html(scene(data, frame, card(), 'bottom-left', size))}</div>`);
          }
          pages.push(`<div data-scene="${H} ${size ?? 'M'} ${ck} code" style="position:relative;width:1280px;height:${H}px">${html(scene(EDITOR_CODE, 'app', card(), 'bottom-right', size))}</div>`);
        }
      }
    }
    clock.height = 720;
    const got = layoutInChromium<{ out: string[]; checked: number }>(pages.join(''), UNDER);
    expect(got.checked).toBeGreaterThan(pages.length * 10);
    expect(got.out).toEqual([]);
    // and what moved for the card (a title past it, a sections list or code pane ending above it) still shows whole at the
    // Editor's own size, M (CompactFrame's default for it, as it ships). At S the shell's toolbar cuts a 15-character
    // publish label with or without a card (its room, not the zone: Task 7b report), so S is held to the zone alone.
    const whole = layoutInChromium<{ problems: { scene: string; text: string; why: string }[] }>(pages.join(''), WHOLE);
    expect(whole.problems.filter((p) => p.scene.split(' ')[1] === 'M').map((p) => `${p.scene}: "${p.text}" ${p.why}`)).toEqual([]);
    expect(whole.problems.filter((p) => p.scene.split(' ')[1] === 'S' && p.text !== 'Veröffentlichen').map((p) => `${p.scene}: "${p.text}" ${p.why}`)).toEqual([]);
  }, 180_000);

  it('the live test\'s "Pastries Menu" (its further section) shows whole and clear of the card at 1280×549, under the photo card and the ControlCard', () => {
    at(119, 120);
    clock.height = 549;
    const pages = ['photo340', 'control330', 'control320', 'statusPhoto'].map((ck) =>
      `<div data-scene="${ck}" style="position:relative;width:1280px;height:549px">${html(scene(BAKERY, 'shell', CARDS[ck]!()))}</div>`).join('');
    clock.height = 720;
    const whole = layoutInChromium<{ problems: { scene: string; text: string; why: string }[] }>(pages, WHOLE);
    expect(whole.problems.filter((p) => p.text.includes('Pastries Menu')).map((p) => `${p.scene}: ${p.why}`)).toEqual([]);
    const titles = layoutInChromium<Record<string, { drawn: boolean; under: boolean }>>(pages, `const o = {};
      for (const sc of document.querySelectorAll('[data-scene]')) {
        const card = sc.querySelector('[data-compact-highlight]').getBoundingClientRect();
        // the further section's title: the page column's own "Pastries Menu" (not the sections list's, nor a tile's)
        const t = [...sc.querySelectorAll('[data-compact-window] *')].find((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() === 'Pastries Menu') && getComputedStyle(e).fontSize === '15px');
        if (!t) { o[sc.getAttribute('data-scene')] = { drawn: false, under: false }; continue; }
        const r = document.createRange(); r.selectNodeContents(t); const b = r.getBoundingClientRect();
        o[sc.getAttribute('data-scene')] = { drawn: b.width > 0, under: b.left < card.right - 0.5 && card.left < b.right - 0.5 && b.top < card.bottom - 0.5 && card.top < b.bottom - 0.5 };
      }
      return o;`);
    for (const ck of ['photo340', 'control330', 'control320', 'statusPhoto']) {
      expect(titles[ck], ck).toEqual({ drawn: true, under: false });
    }
  }, 60_000);
});

/** Composed renders where no word lay under the card: byte for byte as before R70, pinned at FRAMES (taken on loreley
 *  6f1532b, before the fix round). */
const KEPT: Array<[string, number, () => ReactElement]> = [
  ['gallery shell control330 549', 549, () => scene(EDITOR_4E85927E, 'shell', CARDS.control330!())],
  ['gallery shell control330 720', 720, () => scene(EDITOR_4E85927E, 'shell', CARDS.control330!())],
  ['gallery shell ai340 720', 720, () => scene(EDITOR_4E85927E, 'shell', CARDS.ai340!())],
  ['gallery app control330 549', 549, () => scene(EDITOR_4E85927E, 'app', CARDS.control330!())],
  ['gallery app photo340 720', 720, () => scene(EDITOR_4E85927E, 'app', CARDS.photo340!())],
  ['joinery shell control320 549', 549, () => scene(JOINERY, 'shell', CARDS.control320!())],
  ['joinery shell control320 720', 720, () => scene(JOINERY, 'shell', CARDS.control320!())],
  ['code deploy 549', 549, () => scene(EDITOR_CODE, 'app', CARDS.deploy!(), 'bottom-right')],
  ['code deploy 720', 720, () => scene(EDITOR_CODE, 'app', CARDS.deploy!(), 'bottom-right')],
];
const PINNED: Record<string, string[]> = {
  'gallery shell control330 549': ['d2ba8029377c6356', '08387712b6e5f759', '451cc8cd183307d3', '8dc011eaa2d02b22', 'd2ba8029377c6356'],
  'gallery shell control330 720': ['3dc768cdd408d12d', '769d982b0f3ede96', 'ba76c7db5efb39ba', 'd175cbdf1f7dd057', '3dc768cdd408d12d'],
  'gallery shell ai340 720': ['306683bcabf6fc39', '636cafad49398b78', '07963a2dced9c709', 'e6cfe1f1be3cec4b', '306683bcabf6fc39'],
  'gallery app control330 549': ['fe37595300633676', '79d881e18f229586', 'c473f50433d17eaa', 'a84b6976ab1f83d5', 'fe37595300633676'],
  'gallery app photo340 720': ['8b1b1d0f7ba82f44', 'e565a5bec558d539', 'f662a6195b24f9d5', '14ed6c49eedf001d', '8b1b1d0f7ba82f44'],
  'joinery shell control320 549': ['8c7d9d34dc37ec8a', '89dbaa49a753abf9', '54a1dd65c78bec52', '6151db65fdd4af05', '8c7d9d34dc37ec8a'],
  'joinery shell control320 720': ['a3006414940974f8', '0d5f1d1022b3ce48', '1e4c9ae7b539c303', '91e2b4827e705326', 'a3006414940974f8'],
  'code deploy 549': ['4fe17589d9574421', '92efcfe9f281fccd', 'ea2abe9b5cbce49e', '9ba6fc58032a640a', '4fe17589d9574421'],
  'code deploy 720': ['ca79c6176b715f02', 'c407e0a1a515473b', '55037f2e115837cb', '85d28e0d8959f089', 'ca79c6176b715f02'],
};

describe('where no word lay under the card the composed Editor is byte for byte as before (Task 7b, R70)', () => {
  it.each(KEPT)('%s', (name, H, el) => {
    clock.width = 1280; clock.height = H;
    const got = FRAMES.map(([f, d]) => { at(f, d); return sha(html(el())); });
    at(119, 120); clock.height = 720;
    if (process.env.PRINT_PINS) console.log(`  '${name}': ${JSON.stringify(got)},`);
    expect(got).toEqual(PINNED[name]);
  });
});
