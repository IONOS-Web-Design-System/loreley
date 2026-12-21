import { describe, it, expect } from 'vitest';
import { FIT_PAD, FIT_SLACK, fits, textWidth } from '../../ionos/textFit';
import { appFrameFontsAvailable, layoutInChromium } from './chromium';

// Task 14 (spec Addendum B 2026-12-14): the templates decide a text layout before Chromium lays it out (the head row's
// pill on its own line, a context title on two lines), from Overpass's own advances. Each width below is Chromium's
// (chrome-headless-shell 149, macOS, the render workspace's Overpass woff2, measured 2026-12-14 with a span's
// getBoundingClientRect): the estimate never falls under it (a layout that "fits" by the estimate fits in Chromium) and
// stays within 3 % above it (kerning, which the estimate leaves out, only tightens Overpass).
const CHROMIUM: [text: string, size: number, weight: 400 | 600, px: number][] = [
  ['Praxis Dr. med. Keller', 15, 600, 149.078125],
  ['Rufweiterleitung', 15, 600, 116.28125],
  ['Terminanfrage', 15, 600, 101.078125],
  ['Julia Lehmann', 15, 600, 101.734375],
  ['Routineaufkommen eigenständig', 15, 600, 228],
  ['Öffnungszeiten synchronisiert', 15, 600, 209.953125],
  ['Erreichbar', 12, 600, 58.390625],
  ['Aktiv', 12, 600, 29.15625],
  ['Weiterleitung aktiv', 12, 600, 104.765625],
  ['+49 89 4120 9380', 11, 400, 92.75],
  ['praxis-dr-schmidt.de', 11, 400, 102.21875],
  ['Ihr Team konzentriert sich auf die Patientinnen und Patienten vor Ort', 12, 400, 368.828125],
  ['Frau Dr. Weber', 12, 400, 78.46875],
  ['Grüße & Füße – 99,9 % …', 15, 600, 174.296875],
];

describe('textWidth: Overpass advances against Chromium\'s own widths', () => {
  it.each(CHROMIUM)('%s (%i px, %i)', (text, size, weight, px) => {
    const w = textWidth(text, size, weight);
    expect(w).toBeGreaterThanOrEqual(px - 0.5);
    expect(w).toBeLessThanOrEqual(px * 1.03);
  });

  it('soft hyphens and zero-width characters take no room; a character outside the table takes the widest advance', () => {
    expect(textWidth('Ter­min­an­fra­ge', 15, 600)).toBe(textWidth('Terminanfrage', 15, 600));
    expect(textWidth('a​b', 12, 400)).toBe(textWidth('ab', 12, 400));
    const wide = textWidth('中', 15, 600);
    expect(wide).toBeGreaterThanOrEqual(textWidth('W', 15, 600));
    expect(wide).toBeGreaterThanOrEqual(textWidth('%', 15, 600));
    expect(textWidth('', 15, 600)).toBe(0);
  });

  it('a weight of 500 and up reads the SemiBold advances, below it the Regular ones; widths scale with the size', () => {
    expect(textWidth('Terminanfrage', 15, 600)).toBeGreaterThan(textWidth('Terminanfrage', 15, 400));
    expect(textWidth('Terminanfrage', 30, 600)).toBeCloseTo(2 * textWidth('Terminanfrage', 15, 600), 6);
  });
});

describe('fits: the estimate with room for rounded advances', () => {
  it('a width fits when, with the slack and the pad, it is no wider than the room', () => {
    expect(FIT_SLACK).toBeGreaterThan(1);
    expect(FIT_PAD).toBeGreaterThan(0);
    expect(fits(100, 100 * FIT_SLACK + FIT_PAD)).toBe(true);
    expect(fits(100, 100 * FIT_SLACK + FIT_PAD - 0.01)).toBe(false);
    expect(fits(0, 0)).toBe(false);
  });
});

// Task 6g: the app-frame layouts set their UI text in Open Sans and the code variant in Overpass Mono; their words are
// fitted whole (shrunk, then wrapped) before Chromium lays them out, so the estimate carries those faces too (advances
// measured with Chromium's canvas at 2000 px from the render workspace's woff2, 2026-12-21). The same bounds as Overpass:
// never under Chromium's own width, at most 3 % over (kerning only tightens).
const CHROMIUM_OPEN_SANS: [text: string, size: number, weight: 400 | 600, face: 'open-sans' | 'mono'][] = [
  ['Rechenzentrumsstandort', 14, 600, 'open-sans'],
  ['Datenschutzgrundverordnung', 13, 400, 'open-sans'],
  ['Angebot Website-Relaunch', 13, 400, 'open-sans'],
  ['Erstgespräch zu Projektumfang', 14, 400, 'open-sans'],
  ['Hannah Schmitt', 14, 600, 'open-sans'],
  ['Ömer Kaya · Vor 7 T.', 12, 400, 'open-sans'],
  ['99,98 % · 4,50 €/Monat', 16, 600, 'open-sans'],
  ["  project: 'holzwerk-maier',", 13, 400, 'mono'],
  ['# Prompt: Microservice & Endpunkte deployen', 13, 400, 'mono'],
];

describe.skipIf(!appFrameFontsAvailable())('textWidth: Open Sans and Overpass Mono against Chromium (Task 6g)', () => {
  it('each estimate is within [Chromium, Chromium × 1.03]', () => {
    const spans = CHROMIUM_OPEN_SANS.map(([text, size, weight, face], i) =>
      `<span data-i="${i}" style="white-space:pre;font-family:${face === 'mono' ? "'Overpass Mono'" : "'Open Sans'"};font-size:${size}px;font-weight:${weight}">${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span><br>`).join('');
    const px = layoutInChromium<number[]>(spans, 'return [...document.querySelectorAll("[data-i]")].map((e) => e.getBoundingClientRect().width);');
    CHROMIUM_OPEN_SANS.forEach(([text, size, weight, face], i) => {
      const w = textWidth(text, size, weight, face);
      expect(w, text).toBeGreaterThanOrEqual(px[i]! - 0.5);
      expect(w, text).toBeLessThanOrEqual(px[i]! * 1.03);
    });
  }, 60_000);

  it('the default face is Overpass: an existing caller\'s widths are unchanged', () => {
    expect(textWidth('Terminanfrage', 15, 600)).toBe(textWidth('Terminanfrage', 15, 600, 'overpass'));
    expect(textWidth('Terminanfrage', 15, 600, 'open-sans')).not.toBe(textWidth('Terminanfrage', 15, 600));
  });
});
