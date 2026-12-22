import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * Task 14 fix round 1: Chromium's own layout of a template's markup, for the layout tests a static element tree cannot
 * answer. CHROME_HEADLESS_SHELL is a chrome-headless-shell binary, OVERPASS_DIR the render workspace's public/fonts (with
 * Overpass-Regular/SemiBold.woff2); without both the tests that use it skip (`chromiumAvailable`). The page loads the
 * markup, waits for its fonts, runs `measure` (a function body that returns a JSON-able value from `document`) and puts
 * the result in the dumped DOM.
 */
export const CHROME = process.env.CHROME_HEADLESS_SHELL;
export const FONTS = process.env.OVERPASS_DIR;
/** The font files the page loads from OVERPASS_DIR. */
export const OVERPASS_FILES = ['Overpass-Regular.woff2', 'Overpass-SemiBold.woff2'] as const;
/**
 * Whether the Chromium layout tests can run. Locally, without both variables, they skip. Task 17 fix round 1 (review I2):
 * they are the only guard for "text never clips" and the stacked context's real layout, so under CI (`CI` set, as GitHub
 * Actions does) a missing or broken browser or font throws instead — the test file fails loudly rather than skipping
 * (`.github/workflows/templates-ci.yml` installs both, pinned).
 */
export function chromiumAvailable(): boolean {
  const missing = [
    !CHROME ? 'CHROME_HEADLESS_SHELL is not set' : !existsSync(CHROME) ? `CHROME_HEADLESS_SHELL (${CHROME}) does not exist` : '',
    !FONTS ? 'OVERPASS_DIR is not set' : OVERPASS_FILES.filter((f) => !existsSync(join(FONTS, f))).map((f) => `OVERPASS_DIR has no ${f}`).join('; '),
  ].filter(Boolean);
  if (!missing.length) return true;
  if (process.env.CI) {
    throw new Error(`CI: the Chromium layout tests cannot run — ${missing.join('; ')}. They are the only guard for "text never `
      + 'clips" and the stacked context\'s real layout, so CI must not skip them: install chrome-headless-shell and the Overpass '
      + '400/600 woff2 files and export both variables (see .github/workflows/templates-ci.yml).');
  }
  return false;
}

/**
 * Task 6g fix round 1: the app-frame layouts' UI faces, which the app-frame checks (budgets, fill, purity of fitted text,
 * the cards' boxes, the Open Sans / Overpass Mono estimate) measure with: Open Sans 400 / 600 and Overpass Mono 400 under
 * the render workspace's file names. Without them Chromium would lay the text out in a fallback face.
 */
export const APP_FRAME_FACES = ['OpenSans-Regular.woff2', 'OpenSans-SemiBold.woff2', 'OverpassMono-Regular.woff2'] as const;
export const appFrameFontsMissing = (dir: string | undefined): string[] =>
  APP_FRAME_FACES.filter((f) => !dir || !existsSync(join(dir, f)));
/**
 * Whether the app-frame Chromium checks can run: Chromium and Overpass (`chromiumAvailable`) and the app-frame faces in
 * OVERPASS_DIR. Locally a missing face skips them; under CI it throws (`.github/workflows/templates-ci.yml` installs the
 * faces, pinned), so the checks never measure a fallback face.
 */
export function appFrameFontsAvailable(): boolean {
  if (!chromiumAvailable()) return false;
  const missing = appFrameFontsMissing(FONTS);
  if (!missing.length) return true;
  if (process.env.CI) {
    throw new Error(`CI: the app-frame Chromium checks need the render workspace's UI faces in OVERPASS_DIR, missing: ${missing.join(', ')} `
      + '(install @fontsource/open-sans 400/600 and @fontsource/overpass-mono 400 under these names, see .github/workflows/templates-ci.yml).');
  }
  return false;
}

/** Optional faces (family, weight, file in OVERPASS_DIR). */
const EXTRA_FACES: readonly (readonly [string, number, string])[] = [
  ['Open Sans', 400, 'OpenSans-Regular.woff2'], ['Open Sans', 600, 'OpenSans-SemiBold.woff2'],
  ['Overpass Mono', 400, 'OverpassMono-Regular.woff2'],
];

export function layoutInChromium<T>(markup: string, measure: string): T {
  const dir = mkdtempSync(join(tmpdir(), 'tpl-layout-'));
  try {
    const face = (w: number, f: string, family = 'Overpass') => `@font-face{font-family:'${family}';font-weight:${w};src:url(${pathToFileURL(join(FONTS!, f)).href})}`;
    // Task 6c: the app-frame layouts set their UI text in Open Sans and the code variant in Overpass Mono, the render
    // workspace's other IONOS faces; loaded when OVERPASS_DIR (the workspace's public/fonts) has them, else the page falls
    // back as before (the Overpass-only tests never name them).
    const extra = EXTRA_FACES.filter(([, , f]) => existsSync(join(FONTS!, f))).map(([family, w, f]) => face(w, f, family)).join('');
    const script = `document.fonts.ready.then(()=>{const out=(()=>{${measure}})();document.body.setAttribute('data-out',JSON.stringify(out));});`;
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>${face(400, 'Overpass-Regular.woff2')}${face(600, 'Overpass-SemiBold.woff2')}${extra}body{margin:0}</style></head>`
      + `<body>${markup}<script>${script}</script></body></html>`;
    const file = join(dir, 'page.html');
    writeFileSync(file, html);
    // --no-sandbox: GitHub's ubuntu-24.04 runners restrict unprivileged user namespaces (AppArmor), so Chrome's sandbox
    // aborts at launch with SIGTRAP. The page is one this helper just wrote from the test's own markup.
    // --font-render-hinting=none (Task 6l): Remotion launches the render workspace's Chromium with it, so text there takes
    // the fonts' own advances (agent-svc's Debian chromium draws macOS's widths). Without it, chrome-headless-shell on Linux
    // rounds each glyph's advance to a whole pixel, a layout prod never draws (CI measured "Rechenzentrumsstandort" 2.7 px
    // wider). macOS lays text out the same with or without it.
    const dom = execFileSync(CHROME!, ['--headless', '--no-sandbox', '--disable-gpu', '--font-render-hinting=none', '--allow-file-access-from-files', '--virtual-time-budget=5000', '--dump-dom', pathToFileURL(file).href], { encoding: 'utf8', timeout: 60_000, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 256 * 1024 * 1024 });
    const m = /data-out="([^"]*)"/.exec(dom);
    if (!m) throw new Error('no layout record from Chromium');
    return JSON.parse(m[1]!.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')) as T;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
