---
small: true
styles: [plain, opaque-embed]
---

# IONOS chat, status and result pieces; device mockups

With `small-format.md`: these pieces sit inside its four layouts and never add a layout, a second focus or a marker.

## When

- `ChatBubble`: a chat context (a chatbot, a reply, messages). `from="self"` is the person's message, `from="ai"` the AI's reply, which sits on the right; self first, the reply last. On a brand (non-AI) feature the reply is a `from="self"` bubble too, never `from="ai"`. `text` only when the body quotes the message, verbatim; else omit it. In a chat the AI's thinking and reply are only this `from="ai"` bubble: its own dots, then it grows and streams the reply (pass no `shimmer`); never thinking lines (`InlineAiThinking`, `AiTextLines`) or a separate thinking card.
- `StatusPill`: a small element showing one status the body (or `words:`) states. It floats on the focused element's edge or beside it, never inside a card's body. One pill; a second only for a status the body words apart, never one word for two states. `label` = that word, verbatim, from the labels or the brief's `words:`; `tone="success"` for a done state, else `"neutral"` (pending: a clock `icon`); `size="s"`, or `"l"` when the pill is the moment.
- `ResultCard`: a compact ✓ outcome summary when the body states a finished outcome (done, ready, counted): `title` and `subtitle` are the body's own words for it (or the brief's `words:`), verbatim, else skeleton; both count toward the 3 labels. The deliverable itself (logo tiles, a page) stays in the focused card.

## In the layouts

- Key moment: bubbles are the focused card's `children`. The pill floats on the focused card's top edge, clear of the ai-badge's corner. The result card overlaps the focused card's lower edge, offset left.
- Moment in app: bubbles inside the window; a pill or result card overlaps the window's edge away from the ai-tile, above a mockup's PNG.
- Floating pieces: a pill at the last item pill's right end; a result card below the last pill, offset left. Icon story: none.
- At most one result card. A pill or card that is the result lands in the moment's result beat, no overshoot.

## AI colour

None is an AI marker: the one marker stays section 6's. The AI bubble's gradient is AI-generated content and may sit beside the marker. The pill and the result card never take AI colour or glow.

## Device mockups (moment in app)

Only moment in app takes a listed `[mockup]`, as listed, never swapped or dropped; with none listed, the bare `AppWindow`. Draw it with `<DeviceApp>`: `file`, `size`, `screen` copied from its row, plus `left`, `top`, `width` and `canvasHeight={216 + 216 * height / Math.min(width, height)}` (the canvas bottom in box px, from `useVideoConfig()`); it does the PNG, the screen and their geometry: no padding, radius or wrapper around it. Its children are the app at template scale (pieces at their own sizes, flex); `layout` "chat", "list" or "dashboard" (stats first, the chart last). The canvas edge cuts it as it cuts the window; the ai-tile is its sibling, above it.
