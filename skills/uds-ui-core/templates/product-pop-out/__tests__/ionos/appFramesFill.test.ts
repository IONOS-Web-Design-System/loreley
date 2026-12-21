import { describe, it, expect, vi } from 'vitest';
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Task 6g (6e: 6–7 renders per arm had a third or more of the window blank: Setup's tiles then nothing, Console's chart
// then nothing, DomainSearch's three rows then nothing): each layout fills its window body with its contract's MINIMUM
// content, at M and S on 1280×720 and 1280×549. The measure (`appFrameMeasure.ts` BLANK): the share of the body's height
// in full-width bands with no content within 24 px (a ContainerShell's areas each count as a body, cut at the shell's
// edge). The gallery's approved scenes measure 0–27 % by it; 6e's empty frames 35–60 %. The rest state (the last frame).
const clock = vi.hoisted(() => ({ frame: 119, durationInFrames: 120 }));
vi.mock('remotion', async (importOriginal) => {
  const { createElement } = await import('react');
  return {
    ...(await importOriginal<typeof import('remotion')>()),
    Img: (p: Record<string, unknown>) => createElement('img', p),
    useCurrentFrame: () => clock.frame,
    useVideoConfig: () => ({
      width: 1280, height: 720, fps: 30, durationInFrames: clock.durationInFrames, id: 'test',
      defaultProps: {}, props: {}, defaultCodec: null, defaultOutName: null, defaultVideoImageFormat: null,
      defaultPixelFormat: null, defaultProResProfile: null,
    }),
  };
});

import { MINIMUM } from './appFrameCases';
import { compactFrame } from '../../ionos/compactFrame';
import { chromiumAvailable, layoutInChromium } from './chromium';
import { BLANK } from './appFrameMeasure';

/** The four windows a layout is drawn at: M and S on the two board shapes. */
export const WINDOWS = [
  ['M 1280×720', compactFrame(1280, 720, 'M').frame], ['S 1280×720', compactFrame(1280, 720, 'S').frame],
  ['M 1280×549', compactFrame(1280, 549, 'M').frame], ['S 1280×549', compactFrame(1280, 549, 'S').frame],
] as const;
const LIMIT = 0.2;

describe.skipIf(!chromiumAvailable())('each layout fills its window at its minimum content (Task 6g)', () => {
  it('every MINIMUM scene, at every window: under 20 % of the body blank', () => {
    clock.frame = 119;
    const scenes: [string, ReactElement][] = MINIMUM.flatMap((m) => WINDOWS.map(([k, f]) => [`${m.id} · ${k}`, m.frame(f.w, f.h)] as [string, ReactElement]));
    const markup = renderToStaticMarkup(h('div', null, ...scenes.map(([id, el], i) =>
      h('div', { key: i, 'data-scene': id, style: { position: 'relative', margin: 20, width: 'fit-content' } }, el))));
    const got = layoutInChromium<Record<string, { bands: number; bodies: number }>>(markup, BLANK);
    const over = scenes.map(([id]) => [id, got[id]!] as const).filter(([, g]) => g.bands >= LIMIT)
      .map(([id, g]) => `${id}: ${(g.bands * 100).toFixed(1)} %`);
    for (const [id] of scenes) expect(got[id]!.bodies, `${id} has a window body`).toBeGreaterThan(0);
    expect(over).toEqual([]);
  }, 120_000);

  it('the measure can fail: a body whose lower half is empty measures over the limit', () => {
    const markup = renderToStaticMarkup(h('div', { 'data-scene': 'half' }, h('div', { 'data-window-body': '', style: { width: 400, height: 400, background: '#fff' } },
      h('div', { style: { height: 180, background: '#0B2A63' } }))));
    const got = layoutInChromium<Record<string, { bands: number }>>(markup, BLANK);
    expect(got.half!.bands).toBeGreaterThan(0.4);
  }, 60_000);
});
