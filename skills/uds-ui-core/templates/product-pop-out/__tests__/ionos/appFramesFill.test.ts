import { describe, it, expect, vi } from 'vitest';
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Task 6g (6e: 6–7 renders per arm had a third or more of the window blank: Setup's tiles then nothing, Console's chart
// then nothing, DomainSearch's three rows then nothing): each layout fills its window body with its contract's MINIMUM
// content, at M and S on 1280×720 and 1280×549, as the composition ships it: inside CompactFrame with its own card at
// its corner (fix round 1: the layouts keep words out from under the card, so the frame measured is the shipped one).
// The measure (`appFrameMeasure.ts` BLANK): the share of the body's height in full-width bands with no content within
// 24 px (a ContainerShell's areas each count as a body, cut at the shell's edge; a colour slab is no content; the card,
// outside the window, fills nothing). The rest state (the last frame).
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

import { CONVERSATION_BUDGET, MINIMUM, type MinimumScene } from './appFrameCases';
import { CompactFrame, compactFrame } from '../../ionos/compactFrame';
import { Conversation, type ConversationProps } from '../../ionos/Conversation';
import { appFrameFontsAvailable, layoutInChromium } from './chromium';
import { BLANK, SHOWN } from './appFrameMeasure';

/** The four windows a layout is drawn at: M and S on the two board shapes. */
export const WINDOWS = [
  ['M 1280×720', 'M', 720], ['S 1280×720', 'S', 720], ['M 1280×549', 'M', 549], ['S 1280×549', 'S', 549],
] as const;
void compactFrame;
const LIMIT = 0.2;
/** Task 6j fix round 1 (ruling R48): the windows at M, a Conversation's `CompactFrame` default, where a chat at its messages'
 *  budget must show all three; at S fewer may show. */
const M_WINDOWS = WINDOWS.filter(([, size]) => size === 'M');

describe.skipIf(!appFrameFontsAvailable())('each layout fills its window at its minimum content (Task 6g)', () => {
  it('every MINIMUM scene in CompactFrame with its card, at every window (the budget-length chats at M): under 20 % of the body blank', () => {
    clock.frame = 119;
    const ids: string[] = [];
    const runs: Array<[MinimumScene, readonly (typeof WINDOWS)[number][]]> = [...MINIMUM.map((m) => [m, WINDOWS] as [MinimumScene, typeof WINDOWS]),
      ...CONVERSATION_BUDGET.map((m) => [m, M_WINDOWS] as [MinimumScene, typeof M_WINDOWS])];
    const pages = runs.flatMap(([m, windows]) => windows.map(([k, size, H]) => {
      clock.width = 1280; clock.height = H;
      const id = `${m.id} · ${k}`;
      ids.push(id);
      const el = h(CompactFrame, { size, corner: m.corner, highlight: { node: m.card, width: 0, height: 0, ...(m.inside !== undefined ? { inside: m.inside } : {}) },
        children: (w: number, hh: number) => m.frame(w, hh) });
      return `<div data-scene="${id}" style="position:relative;width:1280px;height:${H}px;margin:10px">${renderToStaticMarkup(el)}</div>`;
    }));
    const got = layoutInChromium<Record<string, { bands: number; bodies: number }>>(pages.join(''), BLANK);
    for (const id of ids) expect(got[id]!.bodies, `${id} has a window body`).toBeGreaterThan(0);
    const over = ids.filter((id) => got[id]!.bands >= LIMIT).map((id) => `${id}: ${(got[id]!.bands * 100).toFixed(1)} %`);
    if (process.env.FILL_REPORT) console.log(ids.map((id) => `${id}: ${(got[id]!.bands * 100).toFixed(1)} %`).join('\n'));
    expect(over).toEqual([]);
  }, 120_000);

  // Task 6j (6i: 091b367e and 68191d42, Conversation at 1280×549 with a `result`, passed 3–4 messages and showed only
  // the newest, a third of the window blank): every Conversation MINIMUM scene shows all its messages and its result, at
  // every window, in CompactFrame with its card; 6i's four-message chat (091b367e) shows at least the contract's three.
  it('a Conversation shows every message of its minimum, with and without a result, at every window (Task 6j)', () => {
    clock.frame = 119;
    const msgs = (el: ReactElement) => (el.props as ConversationProps).messages.map((m) => m.text);
    const four: MinimumScene = { id: 'Conversation 091b367e', layout: 'Conversation', corner: 'bottom-left', card: MINIMUM[0]!.card,
      frame: (w, hh) => h(Conversation, { width: w, height: hh, product: 'Anruf-Assistent', title: 'Julia Lehmann', subtitle: 'Anruf beantwortet · 10:42', glyph: 'phone',
        status: 'KI am Telefon', input: 'Nachricht an den Anruf-Assistenten…', result: { title: 'Termin gebucht', subtitle: 'Donnerstag, 14:00 Uhr · Bestätigt' },
        messages: [{ from: 'them', text: 'Hallo, ich möchte bitte einen Termin vereinbaren.' }, { from: 'ai', text: 'Gerne! Passt Ihnen Donnerstag um 14:00 Uhr?' },
          { from: 'them', text: 'Ja, Donnerstag um 14:00 Uhr passt sehr gut.' }, { from: 'ai', text: 'Perfekt, Ihr Termin am Donnerstag ist eingetragen.' }] }) };
    // Fix round 1 (ruling R48): the budget-length chats at M only, where they show all three
    const runs: Array<[MinimumScene, readonly (typeof WINDOWS)[number][]]> = [...[...MINIMUM.filter((m) => m.layout === 'Conversation'), four]
      .map((m) => [m, WINDOWS] as [MinimumScene, typeof WINDOWS]), ...CONVERSATION_BUDGET.map((m) => [m, M_WINDOWS] as [MinimumScene, typeof M_WINDOWS])];
    expect(runs.length).toBeGreaterThanOrEqual(10);
    const want: Record<string, string[]> = {};
    const pages = runs.flatMap(([m, windows]) => windows.map(([k, size, H]) => {
      clock.width = 1280; clock.height = H;
      const id = `${m.id} · ${k}`;
      const probe = m.frame(600, 400);
      const texts = msgs(probe);
      const result = (probe.props as ConversationProps).result?.title;
      // the contract's minimum shows whole; a longer chat shows at least its newest three
      want[id] = [...texts.slice(-3), ...(result ? [result] : [])];
      const el = h(CompactFrame, { size, corner: m.corner, highlight: { node: m.card, width: 0, height: 0 }, children: (w: number, hh: number) => m.frame(w, hh) });
      return `<div data-scene="${id}" style="position:relative;width:1280px;height:${H}px;margin:10px">${renderToStaticMarkup(el)}</div>`;
    }));
    const got = layoutInChromium<Record<string, string[]>>(pages.join(''), SHOWN);
    const missing = Object.entries(want).flatMap(([id, texts]) => texts.filter((t) => !got[id]!.includes(t)).map((t) => `${id}: "${t}"`));
    expect(missing).toEqual([]);
  }, 120_000);

  // Fix round 1 (review finding 2): a chat without a result keeps its composer (the prompt field with `input`) at every
  // window; it gives way only to a result that needs its room, or when not even the newest message fits.
  it('without a result the composer is drawn, at every window (Task 6j fix round 1)', () => {
    clock.frame = 119;
    const bare = CONVERSATION_BUDGET.filter((m) => !(m.frame(600, 400).props as ConversationProps).result);
    expect(bare.length).toBe(3);
    const gone: string[] = [];
    // with its card, and without one (no highlight zone: the whole body is the chat's)
    for (const m of bare) for (const [k, size, H] of WINDOWS) for (const card of [true, false]) {
      clock.width = 1280; clock.height = H;
      const markup = renderToStaticMarkup(h(CompactFrame, { size, corner: m.corner, ...(card ? { highlight: { node: m.card, width: 0, height: 0 } } : {}),
        children: (w: number, hh: number) => m.frame(w, hh) }));
      if (!markup.includes('Nachricht an die KI')) gone.push(`${m.id} · ${k}${card ? '' : ', no card'}`);
    }
    expect(gone).toEqual([]);
  });

  it('the measure can fail: a body whose lower half is empty measures over the limit', () => {
    const markup = renderToStaticMarkup(h('div', { 'data-scene': 'half' }, h('div', { 'data-window-body': '', style: { width: 400, height: 400, background: '#fff' } },
      h('div', { style: { height: 180, background: '#0B2A63' } }))));
    const got = layoutInChromium<Record<string, { bands: number }>>(markup, BLANK);
    expect(got.half!.bands).toBeGreaterThan(0.4);
  }, 60_000);
});
