import { describe, it, expect, vi } from 'vitest';
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Task 6g: filling the window must not push words under the highlight. CompactFrame hands the layout the highlight's zone
// (`useHighlightZone`); MasterDetail ends its list above it, Setup ends its tiles above it and stacks its fields only while they end above it, DomainSearch's
// rows and cart bar and the Console's instance rows end left of it. No word of these layouts lies under the card.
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

import { CompactFrame } from '../../ionos/compactFrame';
import { Setup } from '../../ionos/Setup';
import { DomainSearch } from '../../ionos/DomainSearch';
import { Console } from '../../ionos/Console';
import { MasterDetail } from '../../ionos/MasterDetail';
import { AiSuggestion } from '../../ionos/highlightCards';
import { ControlCard, StatusCard } from '../../ionos/highlightCards';
import { CONSOLE, DOMAIN, MD_3C68349F, MD_5A815001, SETUP_A1E15E07, SETUP_B92D2301 } from './appFrameCases';
import { appFrameFontsAvailable, layoutInChromium } from './chromium';

const check = h(StatusCard, { check: true, glyph: 'gear', title: 'Für Handwerk eingerichtet', line: 'Ohne manuelle Konfiguration', rows: [{ text: 'Pipeline' }, { text: 'Felder' }, { text: 'Vorlagen' }], pill: 'Bereit', width: 320 });
const cart = h(StatusCard, { glyph: 'cart', title: 'Warenkorb', rows: [{ text: 'holzwerk-maier.de', value: '1 €' }], pill: 'Heute fällig: 1 €', width: 300 });
const control = h(ControlCard, { title: 'Arbeitsspeicher', steps: ['4 GB', '8 GB', '16 GB'], from: 0, to: 1, note: 'Ohne Neustart', action: 'Übernehmen', width: 310 });
const suggestion = h(AiSuggestion, { label: 'KI-Vorschlag', title: 'Angebot nachfassen', text: 'Hannah Schmitt hat seit 9 Tagen nicht auf Ihr Angebot geantwortet.', action: 'E-Mail-Entwurf öffnen', width: 330 });
const SCENES: [string, number, number, () => ReactElement][] = [
  ['MasterDetail list', 1280, 720, () => h(CompactFrame, { highlight: { node: suggestion, width: 0, height: 0 }, children: (w: number, hh: number) => h(MasterDetail, { ...MD_5A815001, width: w, height: hh }) })],
  ['MasterDetail list', 1280, 549, () => h(CompactFrame, { highlight: { node: suggestion, width: 0, height: 0 }, children: (w: number, hh: number) => h(MasterDetail, { ...MD_3C68349F, width: w, height: hh }) })],
  ['Setup tiles', 1280, 720, () => h(CompactFrame, { highlight: { node: check, width: 0, height: 0 }, children: (w: number, hh: number) => h(Setup, { ...SETUP_B92D2301, width: w, height: hh }) })],
  ['Setup tiles', 1280, 549, () => h(CompactFrame, { highlight: { node: check, width: 0, height: 0 }, children: (w: number, hh: number) => h(Setup, { ...SETUP_B92D2301, width: w, height: hh }) })],
  ['Setup fields', 1280, 549, () => h(CompactFrame, { highlight: { node: check, width: 0, height: 0 }, children: (w: number, hh: number) => h(Setup, { ...SETUP_A1E15E07, width: w, height: hh }) })],
  ['Setup fields', 1280, 720, () => h(CompactFrame, { highlight: { node: check, width: 0, height: 0 }, children: (w: number, hh: number) => h(Setup, { ...SETUP_A1E15E07, width: w, height: hh }) })],
  // fix round 1: the S window too (the second field stands beside the card)
  ['Setup fields S', 1280, 549, () => h(CompactFrame, { size: 'S', highlight: { node: check, width: 0, height: 0 }, children: (w: number, hh: number) => h(Setup, { ...SETUP_A1E15E07, width: w, height: hh }) })],
  ['Setup fields S', 1280, 720, () => h(CompactFrame, { size: 'S', highlight: { node: check, width: 0, height: 0 }, children: (w: number, hh: number) => h(Setup, { ...SETUP_A1E15E07, width: w, height: hh }) })],
  ['Setup tiles S', 1280, 549, () => h(CompactFrame, { size: 'S', highlight: { node: check, width: 0, height: 0 }, children: (w: number, hh: number) => h(Setup, { ...SETUP_B92D2301, width: w, height: hh }) })],
  ['DomainSearch', 1280, 720, () => h(CompactFrame, { corner: 'bottom-right', highlight: { node: cart, width: 0, height: 0, inside: 0.3 }, children: (w: number, hh: number) => h(DomainSearch, { ...DOMAIN, width: w, height: hh, results: DOMAIN.results.slice(0, 3) }) })],
  ['DomainSearch', 1280, 549, () => h(CompactFrame, { corner: 'bottom-right', highlight: { node: cart, width: 0, height: 0, inside: 0.3 }, children: (w: number, hh: number) => h(DomainSearch, { ...DOMAIN, width: w, height: hh, results: DOMAIN.results.slice(0, 2) }) })],
  ['Console', 1280, 720, () => h(CompactFrame, { corner: 'bottom-right', highlight: { node: control, width: 0, height: 0 }, children: (w: number, hh: number) => h(Console, { ...CONSOLE, width: w, height: hh }) })],
  ['Console', 1280, 549, () => h(CompactFrame, { corner: 'bottom-right', highlight: { node: control, width: 0, height: 0 }, children: (w: number, hh: number) => h(Console, { ...CONSOLE, width: w, height: hh }) })],
];

describe.skipIf(!appFrameFontsAvailable())('the layouts keep their words out from under the highlight (Task 6g)', () => {
  it('MasterDetail, Setup, DomainSearch and the Console at 1280×720 and 1280×549: no word under the card', () => {
    const pages = SCENES.map(([id, W, H, el]) => {
      clock.width = W; clock.height = H;
      return `<div data-scene="${id} ${W}x${H}" style="position:relative;width:${W}px;height:${H}px;margin:10px">${renderToStaticMarkup(el())}</div>`;
    });
    const got = layoutInChromium<{ out: string[]; checked: number }>(pages.join(''), `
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
      return { out, checked };`);
    expect(got.checked).toBeGreaterThan(SCENES.length * 8);
    expect(got.out).toEqual([]);
  }, 60_000);
});
