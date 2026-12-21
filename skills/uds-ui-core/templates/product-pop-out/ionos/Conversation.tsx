/**
 * Task 6c: Conversation, an AI chat, a call the AI answers, or a prompt and its result (prod audit types 3 + 4, 15.8 %).
 * Its own frame, the AppWindow; in the body a head band (who / what, a live status), the messages, an optional prompt
 * field. Highlight corner: bottom-left.
 * The template animates itself: the last AI message thinks, grows and streams (ChatBubble's own clock, 15 → 60 %); a
 * `them` message right before it arrives at 18 → 28 %; a `result` lands under the reply at 60 → 70 %. Older messages rest.
 * It shows the newest whole messages that fit (the Overpass estimate of `textFit.ts`).
 * Task 6g (6e: two messages, then a blank lower half): the composer is always the body's foot (the prompt field with
 * `input` as its placeholder, else empty, and the AI send button), as a chat screen has it; the narrow window's calm
 * bottom quarter is gone (the composer sits there). Its words show whole (`FitLine`). Contract minimum: 3 messages.
 * Task 6j (6i: at 1280×549 a chat with a `result` showed 1 of its 3–4 messages, a third of the window blank): the room is
 * sized from each bubble's lines and the result card's own height (`resultCardHeight`), the messages end above the
 * highlight where it lies over the body (`useHighlightZone`), and the body takes the first of these that shows the most
 * messages: the composer at the foot (a result under the last reply), then the result as the foot in the composer's
 * place (right, beside the bottom-left card); at each, the bubbles at their width, then wider (90 % of the body: fewer
 * lines), then also the head band compact (48 px, a 32 px disc; the body's gaps 10).
 * Fix round 1 (ruling R48): the composer is drawn unless a `result` needs its room (or not even the newest message fits);
 * at M, the Conversation's `CompactFrame` default, three messages at their budget show; at S fewer may show.
 */
import { useCurrentFrame } from 'remotion';
import { AppWindow } from './AppWindow';
import { ChatBubble } from './ChatBubble';
import { ResultCard, resultCardHeight } from './ResultCard';
import { useHighlightZone } from './compactFrame';
import { FlatIcon, SEND_SVG } from '../promptWindow.icons';
import { copyLang, hyphenate } from './hyphenate';
import { lineCount } from './textFit';
import { AI_GRADIENT, Avatar, C, FitLine, Txt, useBeat } from './layoutKit';

export type Message = { from: 'them' | 'ai'; text: string };
export type ConversationProps = {
  product: string; width: number; height: number;
  title: string; subtitle?: string; glyph?: string; status?: string;
  messages: Message[];
  input?: string;
  result?: { title: string; subtitle?: string };
};

const BAR = 30;
const HEAD = 64;
const HEAD_COMPACT = 48;
/** The body's gap between the head band, the messages and the foot (compact: 10). */
const ROW_GAP = 14;
const ROW_GAP_COMPACT = 10;
const GAP = 10;
/** The composer's height. */
const FIELD = 44;

/** A ChatBubble's height for `text` at `maxWidth` (its 3-line clamp, 19 px lines, 12 px padding). */
const bubbleH = (m: Message, maxWidth: number, lang: string) =>
  24 + 19 * Math.min(3, Math.max(1, lineCount(hyphenate(m.text, lang), 15, m.from === 'ai' ? 600 : 400, maxWidth - 32)));

/** How many of the newest messages fit `room` (0 when not even the newest does), `GAP` between them: whole bubbles only,
 *  the chat's end. */
function fitting(heights: number[], room: number): number {
  let used = -GAP;
  let n = 0;
  for (let i = heights.length - 1; i >= 0 && used + GAP + heights[i]! <= room; i--) {
    used += GAP + heights[i]!;
    n += 1;
  }
  return n;
}

/** Task 6j: the bodies tried in turn (see the header): the foot, then the bubbles' width and the head band. */
type Foot = 'field' | 'result' | 'none';
const STEPS = (['field', 'result'] as const).flatMap((foot) => [[false, false], [true, false], [true, true]]
  .map(([wide, compact]) => ({ foot: foot as Foot, wide: wide!, compact: compact! })));

/** Five bars of a live audio wave, moving on the frame. */
function Wave({ colour = C.blue }: { colour?: string }) {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 18, flexShrink: 0 }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const h = 6 + 10 * (0.5 + 0.5 * Math.sin(f / 3.2 + i * 1.3)) * (i === 2 ? 1 : 0.75);
        return <div key={i} style={{ width: 3, height: h, borderRadius: 2, backgroundColor: colour }} />;
      })}
    </div>
  );
}

export function Conversation({ product, width, height, title, subtitle, glyph, status, messages, input, result }: ConversationProps) {
  const beat = useBeat();
  const lang = copyLang();
  const bodyH = Math.max(0, height - BAR);
  const pad = width < 540 ? 16 : 20;
  const inner = width - 2 * pad;
  const zone = useHighlightZone();
  const ai = messages.some((m) => m.from === 'ai');
  const baseW = Math.min(380, Math.round(inner * 0.76));
  const resultH = result ? resultCardHeight({ title: result.title, ...(result.subtitle ? { subtitle: result.subtitle } : {}), maxWidth: baseW }) : 0;
  // the room for the messages under the head band and above the foot (less the result card under the last reply), ending
  // above the highlight where it comes up over the body from below
  const bodyOf = ({ foot, wide, compact }: { foot: Foot; wide: boolean; compact: boolean }) => {
    const bubbleW = wide ? Math.round(inner * 0.9) : baseW;
    const g = compact ? ROW_GAP_COMPACT : ROW_GAP;
    const top = BAR + pad + (compact ? HEAD_COMPACT : HEAD) + g;
    let bottom = height - pad - (foot === 'field' ? FIELD + g : foot === 'result' ? resultH + g : 0);
    if (zone && zone.y > top && zone.x < width - pad && zone.x + zone.w > pad) bottom = Math.min(bottom, zone.y - 8);
    const room = bottom - top - (foot !== 'result' && result && ai ? 8 + resultH : 0);
    const heights = messages.map((m) => bubbleH(m, bubbleW, lang));
    return { foot, compact, bubbleW, room, heights, n: fitting(heights, room) };
  };
  const most = STEPS.filter((st) => st.foot === 'field' || result).map(bodyOf).reduce((a, b) => (b.n > a.n ? b : a));
  // Fix round 1 (review finding 2, ruling R48): the foot (the composer, or the result in its place) gives way only when no
  // body shows even the newest message; never to show more of them (a chat at S may show fewer)
  const pick = most.n ? most : bodyOf({ foot: 'none', wide: true, compact: true });
  const { foot, compact, bubbleW, room, heights } = pick;
  const from = messages.length - Math.max(1, Math.min(messages.length, pick.n));
  const shown = messages.slice(from);
  // fix round 1: the messages spread into the room they leave (10–20 px apart), as a call transcript's rhythm
  const used = heights.slice(from).reduce((a, v) => a + v, 0);
  const gap = shown.length > 1 ? Math.max(GAP, Math.min(20, Math.floor((room - used - 16) / (shown.length - 1)))) : GAP;
  const lastAi = shown.map((m) => m.from).lastIndexOf('ai');
  const arrive = beat(0.18, 0.28);
  const land = beat(0.6, 0.7);
  return (
    <AppWindow productName={product} width={width} height={height}>
      <div data-window-body="" style={{
        width: '100%', height: bodyH, boxSizing: 'border-box', padding: pad, display: 'flex', flexDirection: 'column',
        gap: compact ? ROW_GAP_COMPACT : ROW_GAP, backgroundColor: C.base,
      }}>
        <div style={{
          height: compact ? HEAD_COMPACT : HEAD, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 12,
          padding: compact ? '0 12px' : '0 14px', borderRadius: compact ? 12 : 14, backgroundColor: C.subtle, flexShrink: 0,
        }}>
          <Avatar name={title} glyph={glyph} size={compact ? 32 : 40} fill={C.base} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1, flex: '1 1 0', minWidth: 0 }}>
            <FitLine t="title" box={{ flex: 'none' }}>{title}</FitLine>
            {subtitle ? <FitLine t="meta" box={{ flex: 'none' }}>{subtitle}</FitLine> : null}
          </div>
          {status ? (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8, height: compact ? 28 : 32, padding: '0 12px', borderRadius: 999,
              backgroundColor: C.base, flexShrink: 0, maxWidth: '45%', minWidth: 0, boxSizing: 'border-box',
            }}>
              <Wave />
              <Txt t="label" style={{ color: C.ink }}>{status}</Txt>
            </div>
          ) : null}
        </div>
        {/* the messages from the top; a chat longer than the body shows its end (whole bubbles, `fitting`); `gap` above
            each but the first (Task 6j: a flex gap also stood before the spacer, room `fitting` never counted) */}
        <div style={{
          flex: '1 1 0', minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column',
          justifyContent: 'flex-end',
        }}>
          {shown.map((m, i) => {
            const late = m.from === 'them' && i === lastAi - 1;
            const style = late ? { opacity: arrive, transform: `translateY(${(1 - arrive) * 10}px)` } : undefined;
            return (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', flexShrink: 0, ...(i ? { marginTop: gap } : {}), ...style }}>
                {m.from === 'them'
                  ? <ChatBubble from="self" text={m.text} maxWidth={bubbleW} />
                  : <ChatBubble from="ai" text={m.text} maxWidth={bubbleW} {...(i === lastAi ? {} : { shimmer: 0 })} />}
                {result && foot !== 'result' && i === lastAi ? (
                  <div style={{ alignSelf: 'flex-end', marginTop: 8, maxWidth: '100%', opacity: land, transform: `translateY(${(1 - land) * 8}px)` }}>
                    <ResultCard title={result.title} {...(result.subtitle ? { subtitle: result.subtitle } : {})} maxWidth={baseW} />
                  </div>
                ) : null}
              </div>
            );
          })}
          <div style={{ flex: '1 1 0', minHeight: 0 }} />
        </div>
        {result && foot === 'result' ? (
          <div style={{ alignSelf: 'flex-end', flexShrink: 0, maxWidth: '100%', opacity: land, transform: `translateY(${(1 - land) * 8}px)` }}>
            <ResultCard title={result.title} {...(result.subtitle ? { subtitle: result.subtitle } : {})} maxWidth={baseW} />
          </div>
        ) : null}
        {foot === 'field' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <div style={{
              flex: '1 1 0', minWidth: 0, height: 44, borderRadius: 999, backgroundColor: C.subtle,
              display: 'flex', alignItems: 'center', padding: '0 18px', boxSizing: 'border-box',
            }}>
              {input ? <FitLine t="body" style={{ color: C.meta }}>{input}</FitLine> : null}
            </div>
            <div style={{
              width: 44, height: 44, borderRadius: 999, background: AI_GRADIENT(45), flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <FlatIcon svg={SEND_SVG['paper-plane']} size={20} colour={C.base} />
            </div>
          </div>
        ) : null}
      </div>
    </AppWindow>
  );
}
