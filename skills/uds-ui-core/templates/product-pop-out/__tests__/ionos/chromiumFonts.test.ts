import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { APP_FRAME_FACES, appFrameFontsAvailable, appFrameFontsMissing, layoutInChromium } from './chromium';

// Task 6g fix round 1 (review: CI's OVERPASS_DIR held only Overpass, so the Open Sans / Overpass Mono checks would measure
// a fallback face): the app-frame Chromium checks need the render workspace's UI faces too. Missing, they skip locally
// and fail under CI (the workflow installs them, pinned, from @fontsource).
describe('the app-frame checks\' faces', () => {
  const dirs: string[] = [];
  afterEach(() => { for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true }); });
  const dir = (files: string[]) => {
    const d = mkdtempSync(join(tmpdir(), 'faces-'));
    dirs.push(d);
    for (const f of files) writeFileSync(join(d, f), '');
    return d;
  };

  it('names Open Sans 400 / 600 and Overpass Mono 400 by the render workspace\'s file names', () => {
    expect([...APP_FRAME_FACES].sort()).toEqual(['OpenSans-Regular.woff2', 'OpenSans-SemiBold.woff2', 'OverpassMono-Regular.woff2']);
  });

  it('reports each missing face; none when all are there', () => {
    expect(appFrameFontsMissing(dir(['OpenSans-Regular.woff2']))).toEqual(['OpenSans-SemiBold.woff2', 'OverpassMono-Regular.woff2']);
    expect(appFrameFontsMissing(dir([...APP_FRAME_FACES]))).toEqual([]);
    expect(appFrameFontsMissing(undefined)).toEqual([...APP_FRAME_FACES]);
  });
});

// Task 6l (templates CI red on Linux, run 50842695600): the render workspace's Chromium lays text out at the fonts' own
// advances. Remotion launches it with `--font-render-hinting=none` (@remotion/renderer's open-browser.js), and agent-svc's
// Debian chromium 156 then draws macOS's widths to 1/64 px. chrome-headless-shell on Linux without that switch hints each
// glyph's advance to a whole pixel ("Rechenzentrumsstandort", Open Sans 600 at 14 px: 175 px for 172.33), widths prod never
// draws, so every fit and budget check there measured another layout. The helper passes the switch as Remotion does.
describe.skipIf(!appFrameFontsAvailable())('the helper\'s Chromium lays text out as the render workspace\'s does (Task 6l)', () => {
  it('a line is its glyphs\' own advances at its size (the 2000 px canvas width, scaled), none rounded to a whole pixel', () => {
    const probes: [text: string, size: number, weight: number, family: string][] = [
      ['Rechenzentrumsstandort', 14, 600, 'Open Sans'],
      ['Erstgespräch zu Projektumfang', 14, 400, 'Open Sans'],
      ['Wartungsvertrag am Ihren Beratung mit Kont', 11.1, 400, 'Open Sans'],
      ['+49 89 4120 9380', 11, 400, 'Overpass'],
      ['Weiterleitung aktiv', 12, 600, 'Overpass'],
      ["  project: 'holzwerk-maier',", 13, 400, 'Overpass Mono'],
    ];
    const spans = probes.map(([text, size, weight, family], i) =>
      `<span data-i="${i}" style="white-space:pre;font-family:'${family}';font-size:${size}px;font-weight:${weight}">${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span><br>`).join('');
    const got = layoutInChromium<[number, number][]>(spans, `const ctx = document.createElement('canvas').getContext('2d');
      const probes = ${JSON.stringify(probes)};
      return [...document.querySelectorAll('[data-i]')].map((e, i) => {
        const [text, size, weight, family] = probes[i];
        ctx.font = weight + ' 2000px "' + family + '"';
        return [e.getBoundingClientRect().width, ctx.measureText(text).width * size / 2000];
      });`);
    probes.forEach(([text], i) => {
      const [line, own] = got[i]!;
      expect(Math.abs(line - own), `${text}: ${line} px, its advances ${own.toFixed(3)} px`).toBeLessThan(0.25);
    });
  }, 60_000);
});
