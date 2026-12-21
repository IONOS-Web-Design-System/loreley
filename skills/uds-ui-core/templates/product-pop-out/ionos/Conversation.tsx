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
 */
import { useCurrentFrame } from 'remotion';
import { AppWindow } from './AppWindow';
import { ChatBubble } from './ChatBubble';
import { ResultCard } from './ResultCard';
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
const GAP = 10;

/** A ChatBubble's height for `text` at `maxWidth` (its 3-line clamp, 19 px lines, 12 px padding). */
const bubbleH = (m: Message, maxWidth: number, lang: string) =>
  24 + 19 * Math.min(3, Math.max(1, lineCount(hyphenate(m.text, lang), 15, m.from === 'ai' ? 600 : 400, maxWidth - 32)));

/** The first of the newest messages that fit `room` (at least the newest): whole bubbles only, the chat's end. */
function fitting(messages: Message[], maxWidth: number, room: number, lang: string): number {
  let used = 0;
  let first = messages.length;
  for (let i = messages.length - 1; i >= 0; i--) {
    const h = bubbleH(messages[i]!, maxWidth, lang) + (used ? GAP : 0);
    if (used + h > room && i < messages.length - 1) break;
    used += h;
    first = i;
  }
  return first;
}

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
  const bubbleW = Math.min(380, Math.round(inner * 0.76));
  // the room for the messages under the head band and above the composer; when not even the newest fits, the composer
  // gives way
  const newest = messages.length ? bubbleH(messages[messages.length - 1]!, bubbleW, lang) : 0;
  const roomFor = (field: boolean) => bodyH - 2 * pad - HEAD - 14 - (field ? 44 + 14 : 0) - (result ? 62 : 0);
  const field = roomFor(true) >= newest;
  const room = roomFor(field);
  const shown = messages.slice(fitting(messages, bubbleW, room, lang));
  // fix round 1: the messages spread into the room they leave (10–20 px apart), as a call transcript's rhythm
  const used = shown.reduce((a, m) => a + bubbleH(m, bubbleW, lang), 0);
  const gap = shown.length > 1 ? Math.max(GAP, Math.min(20, Math.floor((room - used - 16) / (shown.length - 1)))) : GAP;
  const lastAi = shown.map((m) => m.from).lastIndexOf('ai');
  const arrive = beat(0.18, 0.28);
  const land = beat(0.6, 0.7);
  return (
    <AppWindow productName={product} width={width} height={height}>
      <div data-window-body="" style={{
        width: '100%', height: bodyH, boxSizing: 'border-box', padding: pad, display: 'flex', flexDirection: 'column',
        gap: 14, backgroundColor: C.base,
      }}>
        <div style={{
          height: HEAD, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 12, padding: '0 14px',
          borderRadius: 14, backgroundColor: C.subtle, flexShrink: 0,
        }}>
          <Avatar name={title} glyph={glyph} size={40} fill={C.base} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1, flex: '1 1 0', minWidth: 0 }}>
            <FitLine t="title" box={{ flex: 'none' }}>{title}</FitLine>
            {subtitle ? <FitLine t="meta" box={{ flex: 'none' }}>{subtitle}</FitLine> : null}
          </div>
          {status ? (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8, height: 32, padding: '0 12px', borderRadius: 999,
              backgroundColor: C.base, flexShrink: 0, maxWidth: '45%', minWidth: 0, boxSizing: 'border-box',
            }}>
              <Wave />
              <Txt t="label" style={{ color: C.ink }}>{status}</Txt>
            </div>
          ) : null}
        </div>
        {/* the messages from the top; a chat longer than the body shows its end (whole bubbles, `fitting`) */}
        <div style={{
          flex: '1 1 0', minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column',
          justifyContent: 'flex-end', gap,
        }}>
          {shown.map((m, i) => {
            const late = m.from === 'them' && i === lastAi - 1;
            const style = late ? { opacity: arrive, transform: `translateY(${(1 - arrive) * 10}px)` } : undefined;
            return (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', flexShrink: 0, ...style }}>
                {m.from === 'them'
                  ? <ChatBubble from="self" text={m.text} maxWidth={bubbleW} />
                  : <ChatBubble from="ai" text={m.text} maxWidth={bubbleW} {...(i === lastAi ? {} : { shimmer: 0 })} />}
                {result && i === lastAi ? (
                  <div style={{ alignSelf: 'flex-end', marginTop: 8, maxWidth: '100%', opacity: land, transform: `translateY(${(1 - land) * 8}px)` }}>
                    <ResultCard title={result.title} {...(result.subtitle ? { subtitle: result.subtitle } : {})} maxWidth={bubbleW} />
                  </div>
                ) : null}
              </div>
            );
          })}
          <div style={{ flex: '1 1 0', minHeight: 0 }} />
        </div>
        {field ? (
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
