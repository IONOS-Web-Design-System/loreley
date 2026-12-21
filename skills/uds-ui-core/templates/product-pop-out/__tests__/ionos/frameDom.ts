/**
 * Task 6g (6e: 11 of 15 ARM A animations warned "a fresh capture's nodes differ from the capture pass (the composition
 * depends on render history)"): a template's frame must be a function of the frame number and its props. agent-svc's SVG
 * capture remounts the composition on every frame (`<Fragment key={frame}>`, template-addons/svg-capture) and re-captures
 * two frames in a fresh tab; anything a template carries from one mount to the next (a `useId`, a module counter, a
 * measurement stored in state) makes the two differ.
 *
 * `frameDoms(entry, frames)` bundles `entry` (TSX source that default-exports `scenes: [id, (frame) => ReactElement][]`)
 * for the browser with esbuild, React's client renderer and a `remotion` whose clock is a context the page sets (as
 * Remotion's is: a frame change re-renders its readers, memoized elements included), and
 * renders, per scene, in Chromium:
 *   - HISTORY: one root, frames 0..N in order, the tree remounted on every frame as the capture does (a keyed fragment);
 *   - PERSIST: one root, frames 0..N in order, the same tree re-rendered (no remount), as a normal render tab does;
 *   - FRESH: for each probe frame, a new root that renders that frame alone.
 * It returns each probe's markup from the three, so a test can hold them equal.
 */
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { layoutInChromium } from './chromium';

const NODE_MODULES = fileURLToPath(new URL('../../../node_modules/', import.meta.url));
const REMOTION_ESM = `${NODE_MODULES}remotion/dist/esm/index.mjs`;
const HERE = fileURLToPath(new URL('.', import.meta.url));

const SHIM = `
import { createContext, createElement, useContext } from 'react';
export * from ${JSON.stringify(REMOTION_ESM)};
// the clock is a context, as Remotion's is: a frame change re-renders every reader, memoized elements included
const Clock = createContext({ frame: 0, durationInFrames: 1, width: 1280, height: 720 });
export const __ClockProvider = Clock.Provider;
export const useCurrentFrame = () => useContext(Clock).frame;
export const useVideoConfig = () => { const c = useContext(Clock); return { width: c.width, height: c.height, fps: 30,
  durationInFrames: c.durationInFrames, id: 'page', defaultProps: {}, props: {} }; };
export const Img = (p) => createElement('img', p);
export const getInputProps = () => ({});
export const staticFile = (f) => f;
`;

const RUNNER = (probes: number[], last: number, width: number, height: number) => `
import { createElement, Fragment } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { __ClockProvider } from 'remotion';
import scenes from './__entry';
const PROBES = ${JSON.stringify(probes)};
// the markup with each style attribute's declarations in a fixed order (React re-renders a persistent tree's styles
// through the CSSOM, which keeps the order they were first set in: the same style, another serialization)
const markup = (host) => {
  const copy = host.cloneNode(true);
  for (const el of copy.querySelectorAll('[style]')) {
    const props = [...Array(el.style.length).keys()].map((i) => el.style[i]).sort();
    el.setAttribute('style', props.map((p) => p + ': ' + el.style.getPropertyValue(p) + (el.style.getPropertyPriority(p) ? ' !important' : '')).join('; '));
  }
  return copy.innerHTML;
};
const clock = (f) => ({ frame: f, durationInFrames: ${last + 1}, width: ${width}, height: ${height} });
const out = {};
try {
for (const [id, at] of scenes) {
  const run = (mode) => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    const got = {};
    const render = (f) => {
      const tree = createElement(__ClockProvider, { value: clock(f) }, at(f));
      flushSync(() => root.render(mode === 'persist' ? tree : createElement(Fragment, { key: f }, tree)));
    };
    if (mode === 'fresh') return null;
    for (let f = 0; f <= ${last}; f++) { render(f); if (PROBES.includes(f)) got[f] = markup(host); }
    root.unmount(); host.remove();
    return got;
  };
  const history = run('history');
  const persist = run('persist');
  const fresh = {};
  for (const f of PROBES) {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    flushSync(() => root.render(createElement(Fragment, { key: f }, createElement(__ClockProvider, { value: clock(f) }, at(f)))));
    fresh[f] = markup(host);
    root.unmount(); host.remove();
  }
  out[id] = { history, persist, fresh };
}
} catch (e) { out.__error = String(e && e.stack || e); }
document.body.setAttribute('data-frames', JSON.stringify(out));
`;

export type FrameDoms = Record<string, { history: Record<number, string>; persist: Record<number, string>; fresh: Record<number, string> }>;

export async function frameDoms(entry: string, o: { probes: number[]; last: number; width: number; height: number }): Promise<FrameDoms> {
  const result = await build({
    stdin: { contents: RUNNER(o.probes, o.last, o.width, o.height), resolveDir: HERE, loader: 'tsx' },
    bundle: true, write: false, format: 'iife', platform: 'browser', jsx: 'automatic', logLevel: 'silent',
    nodePaths: [NODE_MODULES],
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [{
      name: 'frame-dom',
      setup(b) {
        b.onResolve({ filter: /^remotion$/ }, () => ({ path: 'remotion', namespace: 'clock' }));
        b.onLoad({ filter: /.*/, namespace: 'clock' }, () => ({ contents: SHIM, resolveDir: HERE, loader: 'js' }));
        b.onResolve({ filter: /^\.\/__entry$/ }, () => ({ path: '__entry', namespace: 'entry' }));
        b.onLoad({ filter: /.*/, namespace: 'entry' }, () => ({ contents: entry, resolveDir: HERE, loader: 'tsx' }));
      },
    }],
  });
  const js = result.outputFiles[0]!.text;
  // the bundle runs as the page's script; `layoutInChromium`'s measure reads what it left on the body
  const doms = layoutInChromium<FrameDoms & { __error?: string }>(`<script>${js.replace(/<\/script/gi, '<\\/script')}</script>`,
    'const d = document.body.getAttribute("data-frames"); return d ? JSON.parse(d) : { __error: "the bundle did not run" };');
  if (doms.__error) throw new Error(`frameDoms: ${doms.__error}`);
  return doms;
}
