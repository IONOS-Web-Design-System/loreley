import { describe, it, expect } from 'vitest';
import { FIT_PAD, FIT_SLACK, fits, textWidth } from '../../ionos/textFit';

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
