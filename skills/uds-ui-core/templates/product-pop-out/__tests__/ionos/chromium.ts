import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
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
export const chromiumAvailable = (): boolean => !!CHROME && !!FONTS;

export function layoutInChromium<T>(markup: string, measure: string): T {
  const dir = mkdtempSync(join(tmpdir(), 'tpl-layout-'));
  try {
    const face = (w: number, f: string) => `@font-face{font-family:Overpass;font-weight:${w};src:url(${pathToFileURL(join(FONTS!, f)).href})}`;
    const script = `document.fonts.ready.then(()=>{const out=(()=>{${measure}})();document.body.setAttribute('data-out',JSON.stringify(out));});`;
    const html = `<!doctype html><html><head><style>${face(400, 'Overpass-Regular.woff2')}${face(600, 'Overpass-SemiBold.woff2')}body{margin:0}</style></head>`
      + `<body>${markup}<script>${script}</script></body></html>`;
    const file = join(dir, 'page.html');
    writeFileSync(file, html);
    const dom = execFileSync(CHROME!, ['--headless', '--disable-gpu', '--allow-file-access-from-files', '--virtual-time-budget=5000', '--dump-dom', pathToFileURL(file).href], { encoding: 'utf8', timeout: 60_000, stdio: ['ignore', 'pipe', 'ignore'] });
    const m = /data-out="([^"]*)"/.exec(dom);
    if (!m) throw new Error('no layout record from Chromium');
    return JSON.parse(m[1]!.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')) as T;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
