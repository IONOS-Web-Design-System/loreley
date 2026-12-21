import { describe, it, expect, vi } from 'vitest';
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Task 6g: `CompactFrame` takes what the layout and the card say about themselves, so codegen states neither.
// - Size (6e: ARM B copied the Console-only `size={height < 600 ? 'S' : 'M'}` onto 7 of 13 other layouts): without `size`
//   the window takes its layout's default, S for the Console on a canvas under 600 px high, M for the Console otherwise
//   and for every other layout; an explicit `size` wins.
// - The highlight's box (6f: a ControlCard declared 170 drew 185 and ended 5 px past the margin): a shipped card (and the
//   mobile page) states its own width and height as drawn (`Card.box(props)`), and CompactFrame places it by those; the
//   `width` / `height` given are used only for a card that is built by hand.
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

import { CompactFrame, compactFrame, type FrameSize } from '../../ionos/compactFrame';
import { Console } from '../../ionos/Console';
import { Setup } from '../../ionos/Setup';
import { CONSOLE, SETUP_B92D2301, appFrameScenes } from './appFrameCases';
import { appFrameFontsAvailable, layoutInChromium } from './chromium';
import { AiSuggestion, ControlCard, DomainCard, IncomingCall, StatusCard } from '../../ionos/highlightCards';
import { MobilePage, MobileSite } from '../../ionos/MobileSite';

/** The window's and the highlight's boxes CompactFrame drew (their inline left / top / width / height). */
function boxes(el: ReactElement) {
  const m = renderToStaticMarkup(el);
  const read = (attr: string) => {
    const s = new RegExp(`${attr}="" style="([^"]*)"`).exec(m)?.[1];
    if (!s) return undefined;
    const n = (k: string) => Number(new RegExp(`(?:^|;)${k}:(-?[\\d.]+)px`).exec(s)?.[1]);
    return { x: n('left'), y: n('top'), w: n('width'), h: n('height') };
  };
  return { win: read('data-compact-window')!, hl: read('data-compact-highlight') };
}
const canvas = (W: number, H: number) => { clock.width = W; clock.height = H; };
const frameOf = (W: number, H: number, size: FrameSize) => compactFrame(W, H, size).frame;

describe('CompactFrame: the window takes its layout\'s default size', () => {
  const consoleEl = (w: number, hh: number) => h(Console, { ...CONSOLE, width: w, height: hh });
  const setupEl = (w: number, hh: number) => h(Setup, { ...SETUP_B92D2301, width: w, height: hh });

  it('the Console without `size`: S on a canvas under 600 px high, M from 600 px', () => {
    for (const [W, H, size] of [[1280, 549, 'S'], [1600, 599, 'S'], [1280, 600, 'M'], [1280, 720, 'M'], [1080, 1080, 'M']] as const) {
      canvas(W, H);
      const { win } = boxes(h(CompactFrame, { children: consoleEl }));
      expect(win, `${W}×${H}`).toEqual(frameOf(W, H, size));
    }
  });

  it('the Console\'s size reaches the layout: its width and height are the S window\'s', () => {
    canvas(1280, 549);
    const seen: [number, number][] = [];
    renderToStaticMarkup(h(CompactFrame, { children: (w: number, hh: number) => { seen.push([w, hh]); return consoleEl(w, hh); } }));
    const s = frameOf(1280, 549, 'S');
    expect(seen.at(-1)).toEqual([s.w, s.h]);
  });

  it('every other layout defaults to M on any canvas', () => {
    for (const [W, H] of [[1280, 549], [1280, 720]] as const) {
      canvas(W, H);
      expect(boxes(h(CompactFrame, { children: setupEl })).win, `${W}×${H}`).toEqual(frameOf(W, H, 'M'));
    }
  });

  it('an explicit size wins, both ways', () => {
    canvas(1280, 549);
    expect(boxes(h(CompactFrame, { size: 'M', children: consoleEl })).win).toEqual(frameOf(1280, 549, 'M'));
    canvas(1280, 720);
    expect(boxes(h(CompactFrame, { size: 'S', children: setupEl })).win).toEqual(frameOf(1280, 720, 'S'));
  });

  it('with a highlight, the default size is the one the window is placed at', () => {
    canvas(1280, 549);
    const card = h(ControlCard, { title: 'Arbeitsspeicher', steps: ['4 GB', '8 GB', '16 GB'], from: 0, to: 1, width: 300 });
    const { win } = boxes(h(CompactFrame, { corner: 'bottom-right', highlight: { node: card, width: 300, height: 163 }, children: consoleEl }));
    expect(win.w).toBe(486);
    expect(win.h).toBe(340);
  });
});

describe('CompactFrame: a shipped card is placed by its own box', () => {
  const CARDS: [string, ReactElement][] = [
    ['AiSuggestion', h(AiSuggestion, { label: 'KI-Vorschlag', title: 'Angebot nachfassen', text: 'Hannah Schmitt hat seit 9 Tagen nicht geantwortet.', action: 'E-Mail-Entwurf öffnen', width: 330 })],
    ['IncomingCall', h(IncomingCall, { who: 'Laura Fischer', number: 'Eingehender Anruf · 11:05', take: 'KI nimmt an', result: 'Terminanfrage Rezept', subtitle: 'Notiert für Dr. Weber' })],
    ['StatusCard', h(StatusCard, { title: 'Tobias Richter', line: 'Online gebucht', rows: [{ glyph: 'calendar', text: 'Di., 15. Dez. · 10:00' }], pill: 'Bestätigt', width: 320 })],
    ['ControlCard', h(ControlCard, { title: 'Arbeitsspeicher', label: 'Cloud Server M', steps: ['4 GB', '8 GB', '16 GB', '32 GB'], from: 1, to: 2, note: 'Ohne Neustart', action: 'Übernehmen' })],
    ['DomainCard', h(DomainCard, { domain: 'holzwerk-maier.de', tag: 'Verfügbar', price: 'Inklusive', action: 'In den Warenkorb' })],
    ['MobilePage', h(MobilePage, { width: 178, children: h(MobileSite, { name: 'Holzwerk Maier', headline: 'Handwerk', cta: 'Termin anfragen' }) })],
  ];

  for (const [name, card] of CARDS) {
    it(`${name}: the declared height and width are ignored for the card's own box`, () => {
      canvas(1280, 549);
      const box = (card.type as { box?: (p: unknown) => { width: number; height: number } }).box;
      expect(box, `${name}.box`).toBeTypeOf('function');
      const own = box!(card.props);
      const declared = { width: own.width + 40, height: own.height - 30 };
      const { win, hl } = boxes(h(CompactFrame, { size: 'M', corner: 'bottom-left', highlight: { node: card, ...declared }, children: (w: number, hh: number) => h('div', { style: { width: w, height: hh } }) }));
      const g = compactFrame(1280, 549, 'M', { ...own, corner: 'bottom-left' });
      expect(win).toEqual(g.frame);
      expect({ x: hl!.x, y: hl!.y }).toEqual(g.highlight);
      expect(hl!.w).toBe(own.width);
    });
  }

  it('a card built by hand keeps the given width and height', () => {
    canvas(1280, 720);
    const card = h('div', { style: { width: 280, height: 120 } });
    const { hl } = boxes(h(CompactFrame, { highlight: { node: card, width: 280, height: 120 }, children: (w: number, hh: number) => h('div', { style: { width: w, height: hh } }) }));
    expect(hl).toMatchObject(compactFrame(1280, 720, 'M', { width: 280, height: 120 }).highlight!);
  });
});

describe.skipIf(!appFrameFontsAvailable())('the cards\' own boxes are their drawn boxes (Chromium)', () => {
  it('every card variant measures its `box` height, within 1 px', () => {
    clock.frame = 119;
    const L = 'Rechenzentrumsstandort Frankfurt am Main';
    const variants: [string, ReactElement][] = [
      ...appFrameScenes('hero.jpg', 'badge.png').filter((s) => s.highlight).map((s) => [`gallery ${s.id}`, s.highlight!.node] as [string, ReactElement]),
      ['AiSuggestion long title', h(AiSuggestion, { label: 'KI-Vorschlag', title: 'Datenschutzgrundverordnung geprüft und bestätigt', text: 'Kurz.', action: 'Übernehmen', width: 320 })],
      ['AiSuggestion short', h(AiSuggestion, { label: 'KI', title: 'Kurz', text: 'Eine Zeile.', action: 'Ok' })],
      ['IncomingCall long name', h(IncomingCall, { who: 'Maximilian Schneider-Hoffmann', number: 'Anruf · 11:05', take: 'KI nimmt an', result: 'Rezept', subtitle: 'Notiert' })],
      ...[0, 1, 2, 3, 4].map((n) => [`StatusCard ${n} rows`, h(StatusCard, { title: 'Tobias Richter', line: 'Online gebucht', rows: Array.from({ length: n }, (_, i) => ({ glyph: 'calendar', text: `Zeile ${i + 1}`, value: '45 €' })), pill: 'Bestätigt' })] as [string, ReactElement]),
      ...[1, 3].map((n) => [`StatusCard check ${n}`, h(StatusCard, { check: true, glyph: 'gear', title: 'Eingerichtet', rows: Array.from({ length: n }, (_, i) => ({ text: `Schritt ${i + 1}` })), pill: 'Bereit' })] as [string, ReactElement]),
      ['StatusCard ai long title', h(StatusCard, { ai: true, title: L, line: 'Deployment geprüft', rows: [{ text: 'DSGVO-konform' }], pill: 'Aktiv' })],
      ['StatusCard no line', h(StatusCard, { title: 'Holzwerk', pill: 'Live' })],
      ['ControlCard options', h(ControlCard, { title: 'Farbschema', options: [{ label: 'Hell' }, { label: 'Wald' }], selected: 1 })],
      ['ControlCard slider only', h(ControlCard, { title: 'Arbeitsspeicher', steps: ['4 GB', '8 GB'] })],
      ['ControlCard note only', h(ControlCard, { title: 'Arbeitsspeicher', steps: ['4 GB', '8 GB'], note: 'Ohne Neustart' })],
      ['DomainCard', h(DomainCard, { domain: 'holzwerk-maier.de', tag: 'Verfügbar', price: 'Inklusive', note: 'im Paket Plus', action: 'In den Warenkorb' })],
      ...[200, 178].map((w) => [`MobilePage ${w}`, h(MobilePage, { width: w, pill: 'Automatisch mobiloptimiert', children: h(MobileSite, { name: 'Holzwerk Maier', headline: 'Handwerk', cta: 'Termin anfragen' }) })] as [string, ReactElement]),
    ];
    const markup = renderToStaticMarkup(h('div', null, ...variants.map(([id, el], i) => h('div', { key: i, 'data-card': id, style: { position: 'relative', margin: 40, width: 'fit-content' } }, el))));
    const got = layoutInChromium<Record<string, number>>(markup, `const out = {};
      for (const c of document.querySelectorAll('[data-card]')) {
        const box = c.querySelector('[data-highlight-card]') ?? c.querySelector('[data-mobile-page]');
        out[c.getAttribute('data-card')] = box.offsetHeight;
      }
      return out;`);
    for (const [id, el] of variants) {
      const box = (el.type as unknown as { box: (p: unknown) => { height: number } }).box(el.props);
      expect(Math.abs(got[id]! - box.height), `${id}: drawn ${got[id]}, box ${box.height}`).toBeLessThanOrEqual(1);
    }
  }, 60_000);
});
