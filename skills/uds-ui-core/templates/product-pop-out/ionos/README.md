# IONOS illustration templates

Fixed-geometry building blocks for the IONOS illustration legs (Figma "Assets for AI",
`StkUOHcGRMDXOZWT0E2nft`). **Geometry closed, content open**: padding, radius, fills, type and
shadows live inside the template; the caller supplies only the enumerated props (copy, size,
state) and the placement. There is no `style`, `className`, `height` or padding passthrough.

Colours are hardcoded hex from the sheet (the Figma token name sits in a comment); shared values
are in `tokens.ts`, shared pieces (skeleton bars, flat icons, AI text lines) in `parts.tsx`. `BadgeSlot` (the ai-badge) renders in any host, even a 0x0 anchor: it opts out of preflight's `img { max-width: 100% }`. It casts no shadow (Figma's KI-Badge has none). No piece sets Overpass above 600 (user ruling 2026-11-30; the font catalog has no 700 face).
`ContainerShell` (Figma "IONOS Config"): the product frame for hosting and other non-AI products and for any frame that shows a customer's website. A rounded blue shell (Task 6c, shell B: `#0E2D66 → #0A4FAF`, one step lighter than the `#0B2A63` canvas) with an icon rail (`#173B7A`; logo tile, 48 × 40 buttons with outline-style glyphs in the board's muted blue-grey; a top bar on a slim canvas, `width / height < 0.75`) and 1 to 3 light function areas with the "stronger" shadow that lifts them off the shell on every side, 24 px from the rail and the shell's edges; the main area runs past the shell's bottom edge (`cutBottom`, default). Decorative: no brand text but the logo mark, and the areas' content is never styled. `railIcons` takes `performance`, `layout`, `pen`, `image`, `color-palette`, `comment` (drawn with `chat`), `chat`, and (R9) `server`, `database`, `cloud`, `globe`, `shield`, `lock`, `envelope`, `cart`, `contacts`, `user-group`, `gear`, `home`, `document`, `folder`, `calendar` (UDS has no chart glyph); any other name throws. `ShellSite` (R8), from the same module, places one `siteLayouts` layout in an area: laid out 250 board px wide and scaled to the area, padded 12 with `BleedInset` (the hero's `Bleed` runs edge to edge), from the area's top; on a cut work surface it runs to the shell's bottom edge with no bottom padding, so nothing (SiteHero's headline, BookingSplit's call to action) is lost. ContainerShell hands each area its box through a context for it; outside an area `ShellSite` throws. `ShellPage` (Task 6c) is the customer's site as a white page directly on the shell: its area is bare (no light container), the page carries the areas' shadow, and it is the `SiteHero` layout with the site's words (`links` and `services` required, no template words), never a bar.

The thinking process animates itself (user ruling 2026-11-30: write-on, no sweep, a breathing glow and fill). One
frame-driven clock, `useAiThinking()` / `aiThinkingAt()` in `parts.tsx` (no CSS animation; only `width` and
`opacity` change, so the vector export keeps it), runs in the thinking beat (the card 15 % → 45 % of the clip, the
inline block 25 % → 45 %, `AI_THINKING_FROM`; compressed into D − 1 s like the rule's beats):
- `AiTextLines`: each bar is a radius-4 clip whose width grows over the bar's full-length sheet gradient; the bars
  write on left → right one after another (`aiWriteOnTiming`: grow 0.45·beat within 6–18 frames, stagger ≤ 10, at
  30 fps; done inside the beat) and hold full. Nothing is written before the beat.
- `AiThinkingCard` (process): `AiGlowBreath`, a card-sized layer with a second copy of the sheet glow, fades
  0 → `AI_GLOW_BREATH` (0.35) → 0 on a raised cosine over whole slow cycles (`aiBreathCycles`: ≥ 40 frames, one as
  short as 24). The card's own glow is always the sheet's. Only a card showing thinking lines breathes (its own, with no
  `children`, or an `AiTextLines` anywhere among them); a card holding a control (an AI interaction, 765:5805) or a result stack keeps the still sheet glow.
- `InlineAiThinking`: its solid #FAE7FE fill is a layer, `AiFillBreath`, whose opacity dips 1 → 1 − `AI_FILL_BREATH`
  (0.85) → 1 on the same breath. The dashed #D746F5 frame never moves.

Outside the beat, in the Hold and on a still, every piece is exactly the sheet (`AI_THINKING_REST`: full bars, the
still glow, the solid fill). The override prop keeps its historical name, `shimmer`, so agent-svc's "pass nothing,
`shimmer={0}` only to freeze" and stored compositions stay true: omitted = animated; a number freezes the piece
(`aiThinkingFrozen`): `0` = the sheet, `1` = nothing written yet, in between the write-on at that share; a frozen
piece never breathes.
The wrapping labels hyphenate German copy: `AiTile` M's two-line label and the `AiThinkingCard` title get soft hyphens
(U+00AD) from `hyphenate.ts`, Liang's algorithm over the vendored TeX patterns `hyphenPatternsDe.ts` (hyph-de-1996,
2024-02-28, MIT, ~270 KB of data). CSS `hyphens: auto` cannot do it: agent-svc's Chromium runs with
`--disable-component-update`, so it has no hyphenation dictionaries. The language is the `lang` prop, else the render's
`market` (agent-svc's input props, so a re-render follows its market; read once per page), else German; only German
is hyphenated. All-caps words (IONOS, DSGVO, KI) and tokens with `@`, `/`, `_` or an inner `.` / `:` (e-mail addresses,
URLs, file names, versions) stay whole; the rest of a compound still breaks (DSGVO-kon-form). One-line
labels (AiTile L, the button, URL and app name) keep their ellipsis. agent-svc's SVG capture draws a soft hyphen where a
line broke at it (capture `charRect`), so the SVG matches the raster.
`SubContentCard` stretches its children to the inner width (width − 40). `IllustrationButton` trims its label
to cap height (`text-box: trim-both cap alphabetic`, as the sheet's leading trim) and centres it on both axes.
`AppWindow device` (R8) is the window as a device mockup's screen: placed at the mockup's `screen=` slot under the PNG,
exactly the slot, no shadow, its surface edge to edge and bleeding `DEVICE_BLEED` (1.5 % of the slot's short side) under
the bezel; a tablet-shaped slot is square, a phone-shaped one (long side ≥ 1.8 × short) takes `DEVICE_PHONE_RADIUS`
(11 %), the middle of the 7–14 % band that leaves no glass uncovered and nothing past either phone mockup's body
(rasterised against 837:19635 / 837:19627; every iPad is clean square). `device={true}` alone keeps exactly this
layout (R21b: element for element and pixel for pixel the pre-R21 template, so stored compositions and today's prompts
render as before), with R11's safe areas on a phone: `DEVICE_PHONE_SAFE_TOP` (5 %) and `_BOTTOM` (7 %) of the slot's
short side, the smallest insets at which a box 16 px in clears the glass's corner curve by 2 px (the flat phone at
its PNG size is the worst).
The device viewport (R21) is opt-in: a named class or slug, or `layout` / `footer` (then `true` infers the class).
R21f (user 2026-12-01: "The screen content on mockup should in an abstract styles same as the templates based on
dimension size, including the ipad", "for low fidelity"): it has two scales, `fidelity` on `AppWindow` and `DeviceApp`.
`'low'` (the default; the wireframe direction, which teaches `DeviceApp`) is the TEMPLATE scale: the slot's own units
(the composition's 432 design box), no transform, the sheet's 30 px bar, R11's safe areas in px, and the fill layouts'
fillers as abstract template pieces (48 px subtle-card rows with a disc and two skeleton bars; a few big dashboard cards:
3 columns on a landscape iPad, else 2; a chart card of skeleton bars that fills its cell), so a skeleton bar on an iPad
in a 432 tile is the size of one in a SubContentCard beside it; a screen narrower than `LOW_FIDELITY_MIN_SHORT` (phone 240,
iPad 180 on the short side: a phone kept at its physical proportion beside an iPad) is laid out at it and scaled down
whole, so its pieces never squeeze. `'high'` (a real product interface) is what follows.
At high fidelity the screen is the device at its real size: `deviceViewport()` lays it out in the device's logical points
(`DEVICE_LOGICAL_SHORT`: iPhone 390, iPad Pro 11" 834, 13" 1032 on the short side; the long side from the slot's aspect,
which lands within 0.5 % of 844 / 1194 / 1376) and scales it once from its top-left onto the slot, so it fills the
slot exactly (no gap, nothing past the glass but the bleed; checked against all six mockup PNGs). `device` names the
class: `'phone'`, `'ipad-11'`, `'ipad-13'` or the mockup's catalog slug as listed; with `layout` or `footer`, `true`
infers phone or the 11-inch iPad from the slot's shape. In it a 56 pt app bar (name 17 pt, wordmark 15 pt high, one baseline), then the
body, which fills the rest: one content box that grows to the bottom (a dashboard's `flex: 1` / `height: '100%'` tiles
the screen) and never shrinks its rows (a list runs on past the bottom edge, cut there). `layout="chat"` stacks the
children from the bottom up above an input bar (`input`: its placeholder, else a skeleton bar; a blue send button), a
child with `from="ai"` on the right; a long chat runs off at the top under the bar. `footer` pins any content below the
body (in a chat, in place of the input bar). At high fidelity write the screen in points with the pieces at their own
sizes, flex and %, never slot pixels: on an iPad in a small tile its text is small, because that is its real size (at
low fidelity it is the design box's units, the templates' own scale, and stays legible); the legible labels of
the moment live on the floating pieces (ai-tile, pills, result card), which stay at the sheet's canvas sizes. A chat's
moment is its newest messages: on a phone the canvas edge cuts, pass `visibleHeight` (R21b: how much of the screen,
from its top, lies inside the canvas, in slot px); the newest message then ends `CHAT_VISIBLE_MARGIN` (16 pt) above
that line, older skeleton bubbles (the R8 skeleton's shape, static, in the self bubble's grey on both sides since R21d:
the one real AI reply stands out) fill above, and the input bar stays at the screen's physical bottom, cut away, as a
scrolled chat. Without it (or with the whole screen visible) the chat sits on the input bar.
R21d: at an iPad's real size codegen's few rows or cards leave most of the screen empty (r25-tablet, r25-ipad-dash), so
two more layouts fill by construction, phone and iPad, to the physical bottom (the canvas edge cuts what runs past it;
`visibleHeight` is a chat's alone): `layout="list"` puts the given rows first, then IONOS skeleton rows (an icon disc,
a title and a line bar, a trailing meta bar; 72 pt on a phone, 76 on an iPad) past the bottom; `layout="dashboard"` is
a grid over the screen, a stat row (4 cells on a landscape iPad, else 2), the main chart (3 of 4 columns beside a side
list on a landscape iPad, else full width above it), its rows taking the height: the given cards take the stat cells
in order and the last of them the main cell (write the stats, then the chart: the moment lands big); one child alone
takes the main cell; each cell stretches its child to its height; the cells left get skeleton stat cards, a bar chart,
a list. Fillers are plain skeleton, never AI-coloured; the moment's own pieces stay as written.
Two mockups together keep their physical proportion
(`DEVICE_SCREEN_MM`: a phone's screen is ~0.41 × an iPad 11's), each mockup box its own stacking context (`zIndex: 0`)
so a front one covers the back one whole. A phone-shaped slot also keeps small safe areas, as shares of the short side
(in points, so one share holds at every size): `DEVICE_VIEWPORT_SAFE_TOP` (1 %) above the bar's row, its blue still
from the slot's edge, and `DEVICE_VIEWPORT_SAFE_BOTTOM` (7 %) as the body's (or the footer's) bottom padding, its
background still to the edge. Each is the measured worst case (r21/need-logical.py) at which the logo, the name, a row
16 pt in and the input bar clear the glass's corner curve by 2 pt. The mockups draw no notch inside the slot. Tablets
get no inset. Without `device`, `layout` or `footer` the floating window is the sheet's, unchanged.
`DeviceApp` (R21c) owns all of a listed mockup's physics, so a composition writes no device geometry: it takes the
catalog row's values as printed (`file` = the row's file name, `size` = its `size=`, `screen` = its `screen=`), the box
on the canvas (`left`, `top`, `width` or `height`: the other side from the PNG's aspect) and the canvas's height, and
draws the PNG at its own aspect, `<AppWindow device={slug}>` exactly at the slot, the PNG above it, the box its own
stacking context (`zIndex: 0`), and a cut chat's `visibleHeight` (canvas height − box top − slot top). The app is
`AppWindow`'s props (`productName`, `layout`, `input`, `footer`, `children`, at template scale; `fidelity="high"`: the device's points). Floating pieces
are its siblings, above the PNG.
The R8 pieces (Figma 834:19622 / 834:19620 / 834:19621): `ChatBubble` (self: surface/subtle, Overpass 400; ai: the AI
gradient at the sheet's 190 × 43 angle 20.99°, SemiBold white; padding 12/16, radius 16 with a 4 px tail corner,
bottom-left / bottom-right) wraps with German hyphenation to a 3-line clamp (the AiThinkingCard title's clip-box recipe
at a 19 px line); with no `text` its body is two skeleton bars (grey; white at 60 % on the AI gradient, an R8 choice).
R19 (user 2026-12-01): the AI bubble owns the AI's thinking and its reply (`chatReplyAt`, frame-driven like
`aiThinkingAt`). Before its thinking beat it is a compact 60 × 43 bubble on the same gradient and radius holding three
white 6 px dots 5 px apart, centred on the one 19 px line at the tail corner. In the thinking beat (`start` → 45 %,
default `AI_THINKING_FROM.card`; 0.25 in moment in app) the dots wave: each crests in turn (opacity 0.5 → 1, lifted
2 px), in whole cycles of 2/3–4/3 s (`chatDotsCycles`), still outside the beat. In the result beat (45 % → 60 %,
`aiResultWindow`) the gradient, a layer anchored at the tail corner (`right: 0, bottom: 0`), grows its `width` and
`height` from the dots box to the box's 100 % on the move curve (the entrance curve popped 53 % in one frame); once it
is 97 % grown the reply streams, and the dots fade out into its first two frames (R32: before, they were gone 2–3 frames
before it began, an empty gradient between them). The text: the clip box and the text box are the rest's (one text
node, transparent while it streams), so the layout IS the rest's; over it a stage of the text's width
(`container-type: inline-size`) holds one window per line band (`streamLines`: one head sweeps line 1, 2, 3 at constant
speed), each a constant-size box `1 + STREAM_EDGE` (0.2) text widths wide with a fixed soft-edge mask, sliding right and
holding a copy of the whole text box at `width: 100cqw`, counter-shifted so it stays exactly over the in-flow text. R32:
the reply had been a span per grapheme; each inline item rounds its advance, so lines ran long, every glyph settled at
the Hold switch (median 0.2 px, up to 1.5 px), and in 28 of 2010 reply × width pairs a word moved (3 changed the bubble's height); the
copies place every glyph exactly where the rest does. No `text`: the two white bars stream as two lines would
(`streamBars`): the same constant-speed head sweeps bar 1 then bar 2 in fixed full-width slots (R19b: on the entrance
curve each bar popped in at about half its width in one frame); a bar the head has entered by less than its 8 px height
is an 8 px dot at that share of its opacity (R32: it had been a 2 px vertical sliver). R19c: each bubble aligns itself, as
the sheet and board 765:6210 place them by their tail corners: the reply's root carries `marginLeft: 'auto'`, the
visitor's `marginRight: 'auto'`, which a block, a flex row (even centred), a flex column and a grid parent all honour, so
a composition's wrapper `div` cannot leave the reply on the left (r25) and the dots bubble always starts at the right
edge; a shrink-wrapped parent keeps it where the parent is. From 60 % on, in the Hold and on any still, it is exactly the
R8 bubble above (the same markup). `shimmer` freezes it (`0` = the R8 bubble, `1` = the still dots, in between along
grow → stream); the self bubble never moves. Only `width`, `height`, `left`, `opacity` and the dots' `translateY` change;
each band's size and mask are constant. Identity (R32): agent-svc's SVG keys every element by its fiber path,
interpolates it between frames and paints it in its last frame's phase, so below the root the live tree and the rest
tree share no id (rest `bar-0`, `bar-1`, `reply`; live `fill`, `dots`, `stream-bar-*`, `stream-reply`) and the Hold
switch is a clean cut. Before, the rest's bar 1 (or the reply's clip box) had the live gradient layer's id and bar 2 the
dots row's: over the last 1/30 s before the Hold the delivered SVG shrank the gradient into bar 1 and faded the dots in.
`StatusPill` (success: #C7FAE2 / #0FA954; neutral: #DBEDF8, a #8896AA glyph, #001B41 label; s 24 / l 32 high) and
`ResultCard` (white, 1 px #D7D7D7 inside, radius 8, elevation/md, 24 px green check; single 46 / duo 54 high) keep their
titles on one line with an ellipsis, cap-trimmed like `IllustrationButton`; Figma's Bold result title is SemiBold 600.
Task 14 (spec Addendum B 2026-12-14, the user's item 4): the result card's subtitle wraps to at most two lines, German-
hyphenated (`hyphenate.ts`), the card hugging up to `maxWidth`; with one line the duo stays 54 high. Its fix round 1 (F4):
a title wider than the text column (the `textFit.ts` estimate) wraps to two hyphenated 19 px lines too (not cap-trimmed);
`resultCardHeight` gives the card's height (46 / 54, up to 96), and `MomentLayout` reserves that height below the focused
card (`resultNodeHeight` reads the `result` callback's element), so a taller card stays inside the board. The pill and the
result card do not animate: they enter through a wrapping `div` (the head row's pill through `HeadRow`'s `shown`).
agent-svc's SVG tier draws a `text-overflow: ellipsis` cut as Chromium shows it (Task 14; before, it cut mid-glyph).
`HeadRow` (Task 14, the user's item 1: a pill cut the focused card's title to "Praxis Dr. med. Kell") draws the focused
card's head row from words, the look large-format.md §3 approved: a 36 px surface/subtle disc with a 20 px ink glyph (or
the initials, given or the title's), the title (15 px 600 ink) over one line (11 px subtle), the one s `StatusPill` at
the row's end, fading in with `shown` (opacity, a 6 px rise, its room kept). When the title or the line and the pill do
not fit side by side in the enclosing `FocusCard` (its inner width reaches it through `FocusInner`), the pill takes its
own line under the words (8 px below the 36 px row, indented past the disc: `HEAD_PILL_LINE` = 32 px more); outside a
card the pill stays inline and the row's `flex-wrap` keeps the title whole anyway. `end` (a dropdown's `MoreButton`) sits
outside the wrapping part, in a row that never wraps, centred on the 36 px head row at its right edge; its width
(`INTERACTION_METRICS.more`) comes out of the title's room (fix round 1, review I2: it had dropped under the disc). The decision is `textFit.ts`'s Overpass
estimate (the workspace fonts' advances, kerning left out, a 4 % + 2 px slack for rounded advances; pinned against
Chromium's own widths in `textFit.test.ts`), so `MomentLayout` reads the same answer (`headRowShift`, from the element
the `focus` callback returns) and moves every cursor point and the rest below the head row, and `focusOverlay`, down with
the block. A `HeadRow` inside a component of the composition's own is not seen there (nothing moves).
`README.md` is not copied into render workspaces, so it costs no prompt budget. The prompt window
is one level up (`../PromptWindow.tsx`, Figma `770:9547` / `398:4489`).
`MomentLayout` (canvases larger than 512 px; spec 2026-12-07 §5.2–5.4) is the designer boards `765:6226` (floating
elements) and `765:6210` (main frame + highlighting element) plus two variants of the frame layout, `phone` (a portrait
phone as the frame, `PHONE_ASPECT` 0.49) and `prompt` (the generated site behind, the IONOS `prompt-simple` popping out
of its lower-left edge). It owns the canvas (`#0B2A63`, or `transparent`), the virtual board scaled and centred on the
canvas (`momentPlacement`, `momentGeometry.ts`), the arrangement per canvas shape, the z-order (context → focus → result
→ badge → `focusOverlay` → cursor; the pill on top) and every entrance; each slot callback gets its box in board px and
draws the content only.
Entrances (`momentEntrance`, shares of the clip): context fades 0–15 %; the focus card rises 24 px and fades 10–25 %,
the one overshoot (out-back, 2.4 px past rest once); the badge scales 0.6 → 1 and fades 18–28 %; the result card rises
12 px and fades 60–70 %, after the moment's result beat. `prompt`: the pill rises 60 px 0–11 %, types 10–34 %, then the
site fades and rises 14 px 40–52 %; no badge (the send button is the marker). From 70 % and on a still every piece is
at rest. `loop` (a looping render) fades the whole board out from 88 % on the motion rule's exit curve (ease-in cubic), so
the last frame is frame 0's empty canvas; a still ignores it, and without it the board sets no opacity. The badge and the
result card render only with a `focus` (they sit on its corner and lower edge). The board carries `data-brand="ionos"
data-color-scheme="light"`: the pieces stay light-scheme pieces on a dark request (the canvas is a literal colour).
The focused card fits its content (Task 9h H1, user feedback 2026-12-09 on the lg3 e2e: a fixed card was half empty;
Task 9j J1, on the prod replays: content was cropped): its width is the slot's, its height the content's. The slot is
its anchor, not its maximum: the band it may fill is the board less its 16 px margin (`MOMENT_SAFE_MARGIN`), the badge's
overhang and the result card's hang (`momentFocusBand`). The focus box (`focus`'s and `focusOverlay`'s `b`) stays the
slot's design box (`b.h` = the slot's height); the band's height reaches `FocusCard` through the `FocusLimit` context
(`windowInset.ts`) and replaces its `height` as its maximum there (9j fix), so only content taller than the band clips;
outside MomentLayout `height` is its maximum as before. The focus band (the slot's x and width, the band's top and height, no entrance) is a flex column of a
spacer, ONE box that hugs the card and a spacer, CSS only: the spacers' bases are the slot's distances to the band's
edges (a slot-high card lands exactly on its slot), they grow 1 each (a shorter card is centred on its slot, exactly as
9h's flex-centred slot) and each shrinks by the other's base, so both give up the same amount and a taller card grows
evenly about the slot until one spacer reaches 0; the flexbox algorithm freezes it there and the other gives the rest,
so the card's top is clamp(band top, its centred top, band bottom − its height). Everything attached to the card lives
in the hugging box in the card's own px, so it
follows the card's real box without measuring the DOM: the card with its entrance, the result card (the arrangement's
horizontal offset from the card's left edge; it overlaps the card's real bottom edge by the arrangement's amount, at
most the card's padding of 20, so never its content; its own entrance), the badge (its top-right corner, −20/−20, its own entrance),
the overlay and the cursor. `focusOverlay` (Task 9h H2) draws over the card in its px (its box: the slot's width ×
height), NOT inside the card's clip, with the card's entrance, above the card, the result and the badge and below the
cursor: menus, select options and suggestion lists (`MenuList`) go there and may pass the card's edge (inside the board).
The natural cursor (round 2, spec 2026-12-08 §3.1): `cursor` (`{ points, src?, size?, carry? }`, points in the focused
card's board px with the clip fraction `at` the tip arrives and an optional `act`, `click` or `down` then `up`) is drawn
by `MomentCursor.tsx` above every card (the last child of the box that hugs the focused card, `origin` 0/0, in the
card's px); the motion is pure frame math in
`momentCursorMotion.ts` (`CURSOR`). It enters from the lower right (lower left near the board's right edge), from
outside the focused card (pushed ≥ 24 px past its edge along the same line), fading in,
on a quadratic curve bowed 12 % toward the entry side on the move curve, overshoots ≤ 2 px and settles on its arrival
frame, hovers 6 frames, presses 1 → 0.86 → 1 (4 + 7 frames), holds 0.9 through a drag (travelling straight while held:
no bow, no overshoot, so the tip stays on the slider's knob or the carried chip, which follow the chord), then drifts
26/18 px off the control and rests; its sprite stays inside the board. A hugging card (`slack`: MomentLayout passes
the band's top as `y`, the band's height as `h` and slack = the slot's middle − the band's top: the card's top lies
anywhere from the band's top, a card as tall as the band, to its slot's middle, an empty one) is clamped for every top it can have, except
down to the deepest point (drawn content, so the tip always reaches it); its entry starts below the tallest card or
beside it, and the rest drifts up when, at the lowest top, it could leave the board. When MomentLayout draws a result
card it hands the cursor the result's horizontal extent (`result`, card px): a rest whose sprite reaches into that span
drifts right past it, 4 px clear, at the same height, so the arrow never covers the outcome's title (without a result
the rest is unchanged). `cursor.rest` (Task 9i R2, card px) is the composition's own resting point after the last
action (row pieces rest right of their rows, off every label): it replaces the drift's end, same timing and easing, a
still too, inside the board and clear of a result card as above; without it every pose is unchanged. Arrivals are
fitted into the clip: when the rest would end after
the Hold (70 %) they compress proportionally (travels still ≥ 8 frames, no arrival before the card has landed at
25 %), else by the last frame, and a clip too short for
even that plays the whole cursor faster, so no press, `done` or rest ever falls after the last frame. `carry` waits at the `down` point (entering with the focused card,
the tip's clamp), follows the tip and fades after the `up`. A still is the rest pose with every point done. `useMomentCursor(points, still)` gives a composition each
point's `{ hover, press, done, travel, since }` so its controls flip on the press, and continuous values follow the
cursor's own timeline (shifted, floored or compressed): `travel` 0–1 is the eased progress of the travel into a point
(a slider's value from its `up` point), `since` the clip frames since its `done` (a drop's progress); a still gives
travel 1 and since = the clip's length. Ignored on `prompt` and without a `focus`; without
the prop (and without `focusOverlay`) the markup is round 1's (`__tests__/ionos/fixtures/momentLayout-pre-cursor.json`)
with only the H1 move and J1's band: the test rebuilds each of its 160 cases from round 1's markup byte for byte. The pure
module is not `momentCursor.ts`: on a case-insensitive filesystem `./MomentCursor` would load it (`.ts` resolves before
`.tsx`), so no folder may hold two source names differing only by case (`importSpecifiers.test.ts`).
Its context slot provides `WindowInset` (`windowInset.ts`, T12 F7): a `BrowserWindow` or plain `AppWindow` there insets
its body's content by 12 board px (`box-sizing: border-box; padding: 12px` on the body, which keeps its height and clip,
so bars that run out are cut at the window's bottom edge), and an `AppWindow` there draws its `productName` without a
leading "IONOS " beside the logo (Task 9i R8: no "IONOS IONOS Webmail"). Outside the slot the context is 0 and both
windows render byte for byte as before (`__tests__/ionos/fixtures/windows-pre-t12.json`). The context slot also provides
`MomentNeutral` (Task 9j fix): an `AppWindow`'s device layouts (list, dashboard) draw their placeholder discs and bars in
the skeleton's grey there instead of `surface/subtlest`; outside, `false`, and the fixture holds. The template tests call the windows as plain
functions; `vitest.setup.ts` answers the hook with the default (0) when there is no React render.
On floating elements the context slot also provides `MomentRowMotion` (Task 12, spec addendum 2026-12-14; the user's
review of a white glyph on the light context card): `SubContentCard`'s `row` (`{ icon, title?, meta? }`) is the context
card's one row, drawn by the template: a 36 px disc (white on the light card, ink on the dark) with the 20 px glyph in
the tone's accessible colour (`CONTEXT_ROW`: slate `#2E4360` on light, white on dark, each ≥ 3:1 against the disc and
the card fill; the caller never colours it), the title (15 px SemiBold) over the meta (12 px), each one line with an
ellipsis, a `SkeletonBar` for a missing one. Task 14: a title wider than its column (the `textFit.ts` estimate; write's
170 px card showed "Terminan…") wraps, between its words or hyphenated when a word does not fit, up to three lines
(`CONTEXT_TITLE_LINES`; fix round 1, controller ruling on I3: a third line before it is ever cut, the planner's title
≤ 3 words and ≤ ~20 characters), the disc at the row's top; the card is then up to `CONTEXT_MAX_ROW_HEIGHT` (118 px) high
and still clears the badge on every preset and shape (`momentClearance.test.ts`). No preset is widened: answer, write,
build and connect on 4:3 and square place a card under 190 px, where a long 3-word title ("Neue Terminanfrage
Sprechstunde") still takes more than three lines (`contextRow.test.ts`, KNOWN_TOO_NARROW). `momentRowMotion` runs its quiet motion: the cue, one soft pulse ring from
the disc (the glyph's colour at ≤ 0.3 opacity, a raised sine, 10 px out, inside the row's gap) inside `MOMENT_ROW_CUE`
(15–35 %), no ring outside it; the settle, a 16 px check badge on the disc's lower-right edge that scales from 0.6 and
fades in with the result window (60–70 %), for every movement but `grow` and `protect` (`MOMENT_ROW_NO_SETTLE`:
protect's context is the incoming change, whose verdict may be "blocked"; both keep the cue); nothing else on the card
moves; a still and the Hold show the settled state. Outside the floating context slot (IONOS small, a `place` piece, the
other layouts) the row is static. The movement presets (`MOMENT_MOVEMENT_PLACE`) keep the context card clear of the
focused card's badge, and the row's cue (`CONTEXT_CUE_BOX`) clear of the card's glow, by `MOMENT_GLOW_MARGIN` (24 board
px) on every canvas shape (`momentClearance.test.ts`; Task 12 fix round 1, after the e2e `write` run's badge sat on the
cue).
Wide and slim canvases (Task 17, spec Addendum C 2026-12-14: the user saw the movement presets push the cards to the
1280×549 canvas's opposite edges): on the `board` (≥ 1.9 : 1) and `tall` families a movement (not `act`) on floating
elements is ONE centred group — the focused card, its context card partly stacked behind it, its result card — whose
box is centred on the board, so the sides stay empty; 16:9, 4:3 and square keep the
presets, and the approved boards (no movement, `act`), frame, phone and prompt are unchanged. Each movement's stack
(`MOMENT_MOVEMENT_STACK`, board px, the same on every canvas of the family) says where its context peeks out, always away
from the badge: wide, beside the card's left edge (`upper` / `middle` / `lower`, its right edge `MOMENT_STACK_UNDER` (20,
its padding) under the card, so the row is never covered); slim, `above` the card, left-aligned (its bottom 20 under the
card's top, its left edge at least `MOMENT_STACK_PEEK` (90: the cue's 66 + the glow margin) out). `stackPlacement` sizes
the group (the stack's sizes; the 40 % / 45 % floors still hold), cuts the slot to the band and centres it.
MomentLayout pins the stacked context to the focused card's REAL box (inside the box that hugs the card, under it), at
the edge its side rides (`momentStackReach`; the band keeps that room), and centres with the drawn heights
(`resultNodeHeight`, `contextNodeHeight`), so the stack and the centring hold for any card height
(`momentStack.test.ts`, with Chromium's own layout of the real markup). A composition's own `place.focus` or
`place.context` box turns the stack off (today's placement). Gather's items (`place.pieces`) converge into the card and
fade by the rest, so they are not in the centred group (fix round 1, controller ruling on review I1): they start around
the card (`itemsAround`: the composition's order, widths and horizontal offsets; the column's right edge 20 px inside the
card's left edge; `MOMENT_PIECE_H` high), inside the safe area and below the lowest the head row can reach
(`momentHeadLowest`: the card grows about its slot's centre, so its head row sits lowest on a card of its head row alone,
plus its pill's own line, which MomentLayout passes), so an item sliding right into the rows never crosses the head row's
words in any frame (`momentStack.test.ts`; Chromium's layout of the rule's gather example in `ruleExamples.test.ts`).
`FocusCard` is the boards' focused card: white, radius 16, padding 20, the AI glow (or the float shadow), the slot's
width, its height hugging its content up to its `height`, or inside MomentLayout up to the band (`FocusLimit`); it clips
only what is taller.

| Template | Props | Figma node |
|---|---|---|
| `BrowserWindow` | `url`, `width`, `height`, `children?` | `770:9491` |
| `AppWindow` | `productName`, `width`, `height`, `device?` (in a mockup's `screen=` slot: `true` = the pre-R21 layout; `'phone' \| 'ipad-11' \| 'ipad-13'` or the slug = the device viewport), `layout?` (`'fill' \| 'chat' \| 'list' \| 'dashboard'`), `input?` (chat placeholder), `footer?`, `visibleHeight?` (a cut chat: the screen's visible slot px), `fidelity?` (`'low'` template scale, the default \| `'high'` the device's points), `children?` | `770:9486` |
| `DeviceApp` | `file` (the catalog name; Task 9i R4: one already through `staticFile()` is used as is), `size`, `screen` (the catalog row's, as printed; or its numbers as an object or array, the screen in percent, T12 F9), `left?`, `top?`, `width?` \| `height?`, `canvasHeight?`, `src?`, `fidelity?` (`'low'` default), then `AppWindow`'s `productName`, `layout?` (`'chat' \| 'list' \| 'dashboard'` fill the screen), `input?`, `footer?`, `children?` | `asset/mockup` + `770:9486` |
| `AiThinkingCard` | `state` (`'process' \| 'result'`), `title`, `width?` (280), `badgeSrc?`, `shimmer?` (omit: animated; `0`: the sheet), `lang?` (omit: the market), `children?` | `770:9525` (process), `770:9531` (result) |
| `SubContentCard` | `tone` (`'dark' \| 'light'`), `width?` (260), `row?` (`{ icon, title?, meta? }`: the context row the template draws, Task 12), `children?` (win over `row`) | `770:9520` (dark), `770:9510` (light) |
| `InlineAiThinking` | `focused`, `width?` (260), `badgeSrc?`, `shimmer?` (omit: animated; `0`: the sheet), `compact?` (opt-in: 62 high, the large-format board's KI-Bereich; default 71) | `770:9557`, focused `770:9554` |
| `AiTile` | `size` (`'m' \| 'l'`), `label`, `icon?`, `lang?` (omit: the market) | `765:741` (M `765:742`, L `765:746`) |
| `IllustrationButton` | `size` (`'s' \| 'm'`), `label`, `icon?`, `concept?` (`'default' \| 'ai'`), `press?` (0..1) | `772:9583` |
| `ChatBubble` | `from` (`'self' \| 'ai'`), `text?` (omitted or blank: skeleton), `maxWidth?` (260), `lang?` (omit: the market), `shimmer?` (ai; omit: dots → grow → stream; `0`: the sheet; `1`: the dots), `start?` (ai; the thinking beat's start, 0.15), `lines?` (Task 9i R9: the clamp, 1–3 lines with an ellipsis; omitted: 3, today's markup byte for byte; 43 px one line, 62 px two) | `834:19622` (self `770:9552`, ai `770:9550`) |
| `StatusPill` | `tone` (`'success' \| 'neutral'`), `size` (`'s' \| 'l'`), `label`, `icon?` (default `filled-circle-checkmark`) | `834:19620` (`824:19556`/`59`/`62`/`65`) |
| `ResultCard` | `title`, `subtitle?` (given: duo; up to two lines, Task 14), `icon?` (default `filled-circle-checkmark`), `maxWidth?` (280), `lang?` (omit: the market) | `834:19621` (single `824:19609`, duo `824:19613`) |
| `HeadRow` | `title`, `line?`, `icon?` \| `initials?`, `pill?` (`{ label, shown?, tone?, icon? }`: the s pill, its own line when it does not fit), `end?` (a dropdown's `MoreButton`, never wrapped); in a `FocusCard` (Task 14) | `765:6226` / `765:6210` (the focused card's head) |
| `FocusCard` | `ai`, `width`, `height` (the layout's focus box, the slot's; its maximum, or inside MomentLayout the band's via `FocusLimit`: the card fits its content), `children?` | `765:6226` / `765:6210` (the focused card) |
| `MomentLayout` | `layout` (`'floating' \| 'frame' \| 'phone' \| 'prompt'`), `context` (`(box) => …`), `focus?` (`(box) => …`; the card fits its content, centred on its slot, growing within the band), `focusOverlay?` (`(box) => …`; over the card, unclipped: menus and lists), `result?` (`(box) => …`; floating only), `prompt?` (`{ text }`; prompt only), `marker` (`'badge' \| 'none'`), `badgeSrc?`, `transparent?`, `still?`, `loop?` (the board fades out over the last 12 %), `cursor?` (`{ points, src?, size?, carry?, rest? }`, the natural cursor; `rest`: where it rests, card px) | `765:6226` (floating), `765:6210` (frame; `phone` and `prompt` from the approved 2026-12-07 mockups) |
| `useMomentCursor` (`MomentCursor.tsx`) | `points` (MomentLayout's `cursor.points`), `still?` → one `{ hover, press, done, travel, since }` per point (`travel` 0–1 into it, `since` frames after `done`); `MomentCursor` itself is drawn by MomentLayout only | spec 2026-12-08 §3.1 |
| `momentCursorMotion.ts` | pure frame math, no React: `CURSOR`, `cursorPose`, `cursorPhases`, `cursorTimeline`, `cursorCarry`, types `CursorPoint` (`{ x, y, at, act? }`), `CursorPhase`, `CursorRest` (`{ x, y }`) | spec 2026-12-08 §3.1 |
| `Bleed` | `top?`, `children`: full-width content cancelling a padded `FocusCard`'s (20) or window body's (12) inset, a plain block elsewhere; `top` only as the first child | spec 2026-12-08 §3.2 |
| `interactions.tsx` | `OptionChips` (`options`, `hover?`, `selected?`), `MenuList` (`options`, `hover?`, `selected?`, `open`, `from?`: `'top'` below its field, the default, or `'bottom'` opened upward; drawn in MomentLayout's `focusOverlay`), `SelectField` (`value`, `open`, `focused?`), `MoreButton` (`hover`, `press`), `DropZone` (`label`, `file?`, `over`, `progress`), `FileChip` (`name`), `ListRows` (`rows`, `hover?`, `selected?`, `open?`), `Slider` (`value`, `valueLabel`), `AccordionRows` (`rows`, `openIndex`, `open`), `CheckRows` (`rows`, `checked`: one boolean per row, `hover?`; IONOS large's tick boxes: UDS's Checkbox drops `KitCheckbox`'s label), `TextField` (`value`: what shows, sliced as typed; `placeholder?`; `caret?`: a 2 px bar the caller blinks; `search?`: a drawn magnifier; `width?`; Task 9i R1: the drawn text field of type and search, KIT.md's recipe, the value and placeholder plain text nodes, never an `<input>`: the kit has no text field and its search bars' `<input>` value is lost in the SVG); `INTERACTION_METRICS`: the pinned row heights and offsets (every row an explicit height, every text line an explicit px line height) that agent-svc's props block lists for the cursor's points | approved preview v2 `lx-*` (spec 2026-12-08 §3.3) |
| `siteLayouts.tsx` | in a `BrowserWindow`: `SiteHero` (`name`, `headline`, `cta?`, `photo?`, `links?` (a count of bars, or the link words), `text?`, `services?` (words, each after a small glyph); without them bars, see App-frame layouts), `ShopGrid` (`name`, `chips?`, `products`), `BookingSplit` (`services`, `month`, `slots`, `selectedSlot?`, `cta?`, `photo?`: a hybrid's photo as a full-bleed header strip, ~¼ of the body), `PortfolioGallery` (`name`, `tagline?`, `photos?`); in a plain `AppWindow`: `AppDashboard` (`title`, `figures`), `MailPanes` (`folders?`, `rows`, `selected?`, `subject`); Task 9j J3: a hero or tile without a photo, the chart's bars and icon discs are the skeleton's neutral grey (a hero's headline in ink), colour only from real photos and the brand's controls and accents | approved preview v2 §4 (spec 2026-12-08 §3.4) |

## App-frame layouts (IONOS large, Task 6c)

The fixed layouts the user approved in the template gallery (2026-12-18): a compact app window filled with real words,
never skeleton bars. Each layout draws its own frame, animates itself on fixed shares of the clip (its one moment in
30–55 %, at rest from about 70 %, so a still shows the rest state) and takes only words. Shared pieces: `layoutKit.tsx`
(type scale, colours, glyphs, `useBeat`, `Fit` / `FitLine`); glyph names: `phone`, `mail`, `note`, `calendar`, `chat`,
`user`, `users`, `brush`, `heart`, `cart`, `home`, `gear`, `globe`, `server`, `database`, `shield`, `folder`, `document`,
`image`, `layout`, `task`, `clock`, `bolt`, `cloud`, `lock`, `invoice`, `check`, `desktop`, `mobile`, `eye`, `upload`,
`code`, `up`, `performance`, `star`, `location`, `tag`, `search` (another name draws `document`).

**Words show whole (Task 6g).** Every text slot fits its words in this order: the slot's size; shrunk on one line to a
floor of 85 % (the Console's title 80 %, so a 30-character title holds in the S window); wrapped onto a second line
where the slot has room (titles, headlines, a card's title, a tile's label);
an ellipsis only as the last resort, for text beyond the slot's budget. The fit is pure (`textFit.ts`' advances of
Overpass, Open Sans and Overpass Mono; a one-line slot shrinks by CSS against its own width), never a measurement. Each
prop's budget (characters) is in the contracts block (`// budgets …`): at that length a German text shows whole, with
no ellipsis drawn at all (Task 6l: checked exactly, not to the rounded pixel), at S on
1280×549, the tightest window, and at M on 1280×720 (`appFramesBudget.test.ts`, which measured them; a part the S
window leaves out for room, such as Setup's line or the Console's instances, has the M window's budget). Rows that do not
fit whole are left out; a list row's time sits beside its name, else at the end of the line under it, else on a third
line (it never takes the name's room); the code is set at one size that fits its longest line shown.

**Each layout fills its window (Task 6g).** At its contract's minimum content, inside `CompactFrame` with its own card at
its corner (as it ships), each layout leaves under 20 % of its window body blank (`appFramesFill.test.ts`, M and S on
1280×720 and 1280×549; a colour slab counts as empty; the layouts keep their words out from under the card): Setup's tiles take the step's height,
its fields stack, and a wizard footer closes it (a back glyph and the forward action, or a forward glyph); the Console's
chart takes the area its instances leave; DomainSearch's rows share the room and its cart bar (the picked domain and its
price) lands after the press; a Conversation has its composer (Task 6j: a `result` the messages need the room for takes its place, at the right) and
its messages spread a little, three at their budget at M (its default), while at size S fewer messages may show; MasterDetail's
rows share the list, its activity spreads and the record ends in its quick actions (glyphs); the Editor's hero is its
own height, its service tiles take the room (glyph over label; Task 7b: in the shell's narrow work area a tile has 68 px
for its label beside the glyph, so a row whose label does not fit on one line drops its glyph discs, R72, each label
taking its tile's whole inner width and wrapping onto two lines where it must, the row keeping its tiles) and the page's
further sections follow by title (R70: a title the card would cover starts past it; the app frame's sections list and the
code pane end above the card, the deploy row's name before it); its
shell side area ends in a design card (the theme's colours, a type sample); a short code file takes a taller line; the
Dashboard's shell chart grows. No skeleton bars, no placeholder tiles, no slab of empty colour.

**A frame is a function of its number and props (Task 6g).** No template keeps state, a ref, a `useId` or a stored
measurement across frames (agent-svc's SVG capture remounts the composition on every frame and re-captures frames fresh;
Console's chart id was a `useId`, now a hash of its values). `appFramePurity.test.ts` renders every scene's frames fresh,
after a remounting history and in a persistent tree, and holds them equal.

**The caller wraps the layout.** A layout's `width` / `height` are its window's; `CompactFrame` (`compactFrame.tsx`)
reads the composition's size, sizes the window with `compactFrame(W, H, size)` (M: 47 % of the width, 602 × 440 on
1280×720, 602 × 380 on 1280×549; S: 38 %, 486 × 380 / 486 × 340; at least 560 / 480 wide on a square or tall canvas),
puts the highlight on the layout's corner (62 % (M) / 55 % (S) of its width outside, `inside` of its height inside,
default half / 38 %; window and card centred as one group, 6 % of the height clear) and enters both (the window fades
and rises over frames 0–15, the highlight slides in at 18–32 %). Task 6g: without `size` the window takes its layout's
default, S for the `Console` on a canvas under 600 px high (`Console.compactSize`) and M for the Console otherwise and
every other layout; an explicit `size` wins. A shipped card (and `MobilePage`) is placed by its own box as drawn
(`Card.box(props)`), so the `width` / `height` given are read only for a card built by hand. The heights as drawn:

| Card | Height (px) |
|---|---|
| `AiSuggestion` | 124 + the title's lines × 26 + the text's lines × 20 (a one-line title over two lines of text: 190); Task 7: a `photo` adds its media block (half the inner width, less where the card would pass 340; at least 40; Task 7b: on a canvas under 600 px high a third of the inner width, less where the card would pass 45 % of the canvas height) + 14 |
| `IncomingCall` | 152 (a name on two lines: 168) |
| `StatusCard` | 130 (a glyph or AI disc: 126; a line under the title is beside the disc), + rows: in a box 20 + 28 per row − 8 + 14; checked 34 per row − 10 + 14 (two box rows: 212); Task 7: a `photo` adds its media block (half the inner width, less where the card would pass 340; at least 40; Task 7b: on a canvas under 600 px high a third of the inner width, less where the card would pass 45 % of the canvas height) + 14 |
| `ControlCard` | 163 for a title over a slider with its labels and an action (the frame-choice example, with a `label`: 185); + 22 with a `label`; − 8 for a note without an action; choices instead of the slider + 22 |
| `DomainCard` | 127 |
| `MobilePage` | round(width × 844 / 390): 433 at width 200, 385 at 178 |

| Component | Frame | Highlight corner | Its own motion |
|---|---|---|---|
| `Conversation` | AppWindow | bottom-left | the last AI reply thinks and streams 15–60 %, the message before it arrives 18–28 %, a result lands 60–70 % |
| `MasterDetail` | AppWindow | bottom-left | rows stagger in 5–25 %, the selected row is picked 30–36 %, the detail rises 34–52 % |
| `Setup` | AppWindow | bottom-left | the tile is picked 30–40 %, the step fills 45–62 %, the action is pressed at 64 % |
| `Editor` | AppWindow (`frame="shell"`: ContainerShell, a website builder or section editor, Task 6d) | bottom-left (code: bottom-right) | the ring draws 28–38 %, `theme` recolours 45–60 %; code: lines type 10–45 %, deploy 45–65 %; Task 7: `site.photo` fills the page hero behind its words (still) |
| `Calendar` | AppWindow | bottom-left | the booked event pops in 36–50 % |
| `Console` | ContainerShell | bottom-right | the chart draws 15–50 %, the status tags land 40–60 % |
| `Dashboard` | AppWindow (`frame="shell"`: ContainerShell) | bottom-right | figures count up, bars grow 12–45 % |
| `DomainSearch` | ContainerShell (`ai`: AppWindow, the shipped `PromptWindow` as its highlight) | bottom-right (`ai`: bottom-left) | the name types 6–28 %, rows land 32–48 % (`ai`: 48–62 %), the action is pressed at 62 % |
| customer website: `ShellPage` (nav, a text-first hero in the site's own colour or the photo, the services) | ContainerShell, no light area | bottom-right (`MobilePage`) | none (the page is still) |
| `MobilePage` + `MobileSite` | none: the floating highlight | – | pops in 18–32 %, its CTA is pressed at 50 %, `pill` lands at 62 % |
| `AiSuggestion`, `IncomingCall`, `StatusCard`, `ControlCard`, `DomainCard` (`highlightCards.tsx`) | the highlight card | – | AI action at 62 % (Task 7: an `AiSuggestion`'s `photo` lands with its words, 40–52 %); call taken at 40 %, result 50–62 %; rows 42 %+, pill 62 %; slider 38–56 % or choice at 42 %, note 56 %, action 68 %; tag 38 %, action 62 % |

A mobile view of a customer's site is never a swap in the frame: the frame keeps the desktop page and the mobile page
floats at its bottom-right corner. Task 6g: without a `photo` neither page draws an image block or a grey placeholder:
the hero is text first, in the site's own colour (`siteColour(name)`, one of six deep tones, the same on both pages), at
its own height; the desktop page's services follow as cards that share the page's height; the desktop page keeps its
headline, call to action and nav words left of the mobile page and its pill (`CompactFrame` hands the layout the
highlight's zone), and the mobile page keeps a row under its hero where its pill lands (over the photo when there is
one), so the pill covers none of its words (`sitePageMobile.test.ts` at the six compactFrame shapes). The page's call to
action shrinks to fit (85 %) before its ellipsis. The AI cards carry the KI badge when `badgeSrc` is given (the catalog's
`ai-badge-m-aus`). The code variant sets its code in Overpass Mono (agent-svc embeds it for IONOS).

**An illustration's photos (Task 7, UDS-286 part 2, ruling R51).** A plain illustration may carry up to 3 photos (the
planner's `illustrationImages`; codegen places each by `uds-ui-core/rules/shared/illustration-images.md`). On IONOS large
they go only where these templates take one: a `frame-hero` photo is the customer page's hero (`ShellPage` `photo`, and
the same file on its `MobileSite`) or a website builder's page hero (the `Editor`'s `site.photo`: cover-fitted behind
the hero's words at its radius, under a scrim, 20 % black and darker behind the words; the hero keeps its height); a
`highlight` photo is the media block of an `AiSuggestion` (what the AI made or edited: it lands with the words) or a
`StatusCard` (a booked person, product or property): contained above the words, radius 12, half the inner width high
but never so high that the card passes the S window on 1280×549 (340 px; at least 40), cover-fitted with its upper part
kept (`objectPosition: 'center 30%'`), counted in `Card.box`. Task 7b: on a canvas under 600 px high the block is a
short strip, a third of the inner width high (3 : 1) and no higher than keeps the card at 45 % of the canvas height
(247 px on 1280×549; at least 40), so the card stays low at its corner, clear of the shell rail's upper icons;
`Card.box(props, canvas)` states it on the composition's canvas, which `CompactFrame` passes. The app layouts take none. With a photo, a customer page
whose services do not fit their thirds of the row whole, or would run under the mobile page, keeps the row left of it
and wraps the words whole (a long word hyphenated) instead of an ellipsis; services that fit keep the row as it was.
`appFramePhoto.test.ts` pins the markup of the cards and the Editor without a photo, and of the customer page with a
photo whose services fit (at the six compactFrame shapes), to 05db36c's; with a photo, every slot's words keep their
budgets (Task 6l's strict check). Ruling R57: the rules never quote the cards' or the Editor's `photo` (layouts.md and
large-hybrid.md leave it out, `layoutsRuleContracts.test.ts` exempts it): only the images-scoped codegen rule
(`uds-ui-core/rules/shared/illustration-images.md`) documents it, so a run without images never sees the slot.

Codegen reads these contracts from the rules, never from this file (Task 6d): `uds-wireframe/rules/ionos/layouts.md`
quotes each layout's and card's contract in its own section (agent-svc inlines only the section of the layout the brief
names and of its card) and `ionos/frame-choice.md` quotes `CompactFrame` and `ShellPage`; `layoutsRuleContracts.test.ts`
holds both rules to the props types, as `appFrameContracts.test.ts` holds this block. Change a contract here and there
together.

<!-- app-frame contracts -->
```tsx
<CompactFrame size?="M" corner?="bottom-left" highlight?={{ node: card, width: 340, height: 190, inside? }}>
  {(w, h) => <Layout width={w} height={h} … />}
</CompactFrame>   // compactFrame(W, H, size?, { width, height, corner?, inside? }) → { frame, anchors, highlight? }
// size: the layout's default without it (S: the Console under 600 px high); a shipped card is placed by its own box

<Conversation product width height title="Sophie Neumann" subtitle?="Anruf · Sa., 18:42"
  glyph?="phone" status?="KI am Telefon"              // head band: who, what, a live status
  messages={[{ from: 'them' | 'ai', text }]}           // 3–4 (Task 6g: 3 at least), oldest first; the last 'ai' streams in
  input?="Nachricht an die KI"                          // the composer's placeholder (the composer is drawn unless a `result` needs its room)
  result?={{ title: 'Website erstellt', subtitle? }}    // a ✓ result under the last reply (prompt → result)
/>
// budgets Conversation: title ≤ 32, subtitle ≤ 38, status ≤ 19, messages[].text ≤ 60, input ≤ 60
<MasterDetail product width height selected?={0}
  rows={[{ title: 'Hannah Schmitt', line?: 'Website-Relaunch', meta?: 'Di.', glyph? }]}  // 3–6
  detail={{ title: 'Hannah Schmitt', subtitle?: 'Schmitt Gartenbau', status?: 'Angebot offen' }}
  facts?={[['Angebotswert', '4.800 €'], ['Kontakt', '9. Dez.']]}   // 2–3: give them (the record is empty without)
  activity?={[{ glyph: 'mail' | 'note' | 'phone' | 'calendar' | 'task', text, time? }]}  // 3–4: give them
/>
// budgets MasterDetail: rows[].title ≤ 18, rows[].line ≤ 22, rows[].meta ≤ 22, detail.title ≤ 21, detail.subtitle ≤ 21, detail.status ≤ 24, facts[][0] ≤ 12, facts[][1] ≤ 9, activity[].text ≤ 24, activity[].time ≤ 15
<Setup product width height steps={['Branche', 'Profil', 'Fertig']} step?={0}
  title="Wählen Sie Ihre Branche" text?="Wir richten Pipeline, Felder und Vorlagen passend ein."
  options?={[{ label: 'Handwerk', meta?: '12 Vorlagen', glyph?: 'brush' }]} selected?={0}  // 2–4 tiles, or:
  fields?={[['Firmenname', 'Holzwerk Maier'], ['Branche', 'Handwerk']]}                  // 2–4 filled fields
  action?="Weiter"                                      // the footer's forward action (else a forward glyph)
/>
// budgets Setup: steps[] ≤ 24, title ≤ 60, text ≤ 60, options[].label ≤ 22, options[].meta ≤ 34, fields[][0] ≤ 60, fields[][1] ≤ 60, action ≤ 38
<Editor product width height frame?="app" | "shell" sections={['Header', 'Leistungen', 'Referenzen', 'Kontakt']} selected?={0} publish?="Veröffentlichen"
  site={{ name: 'Holzwerk Maier', headline: 'Handwerk mit Leidenschaft', text?, cta?: 'Termin anfragen', photo? }}
  services?={[{ label: 'Möbelbau', glyph?: 'home' }]}          // 2–3 tiles under the hero: give them (the page's service row)
  theme?={['#003D8F', '#0B6E4F']}                              // the page's colour; [from, to] recolours it
  code?={['import { deploy } from …']}                         // code variant: a code pane + deploy row; 6–12 lines
/>
// budgets Editor: sections[] ≤ 13, publish ≤ 24, site.name ≤ 24, site.headline ≤ 38, site.text ≤ 54, site.cta ≤ 32, services[].label ≤ 24, code[] ≤ 36
<Calendar product width height title="Dezember 2026" days={['Mo 14', 'Di 15', 'Mi 16', 'Do 17', 'Fr 18']} today?={1}  // shows what fits
  hours={[9, 14]}                                                                   // the hours shown, 4–6
  events={[{ day: 1, from: 10, to: 11, title: 'Tobias Richter', meta?: 'Beratung' }]}    // 3–7
  booked?={0}                                                                       // the event that books itself in
/>
// budgets Calendar: title ≤ 36, days[] ≤ 15, events[].title ≤ 18, events[].meta ≤ 16
<Console width height title="Cloud Server M" line?="fra-01 · Ubuntu 24.04" status?="Online"
  metrics={[['vCPU', '4 Kerne'], ['RAM', '8 GB'], ['Uptime', '99,98 %']]}              // 2–4 short tiles
  chart={{ label: 'CPU-Last · 24 h', values: [22, 30, 28, 46, …], note?: 'Ø 34 %' }}
  nodes?={[{ name: 'web-01', meta?: '10.0.0.4', status: 'Läuft', tone?: 'success' | 'caution' | 'neutral' }]}
  rail?={['server', 'database', 'globe', 'shield']}                                    // ContainerShell's rail icons
/>   // the chart takes the room the instances leave
// budgets Console: title ≤ 30, line ≤ 36, status ≤ 14, metrics[][0] ≤ 15, metrics[][1] ≤ 9, chart.label ≤ 42, chart.note ≤ 20, nodes[].name ≤ 24, nodes[].meta ≤ 42, nodes[].status ≤ 20
<Dashboard product width height frame?="app" | "shell" title="Übersicht" period?="Letzte 30 Tage"
  kpis={[{ label: 'Neue Anfragen', value: '128', delta?: '+12 %' }]}             // 2–4 tiles
  chart={{ label: 'Anfragen pro Woche', values: [18, 22, …], labels?: ['KW 45', …] }}  // 6–10 bars
  list?={{ title: 'Neue Leads', rows: [['Lena Vogt', 'Website-Anfrage']] }}      // 3–4 rows, wide bodies only
/>
// budgets Dashboard: title ≤ 38, period ≤ 24, kpis[].label ≤ 21, kpis[].value ≤ 9, kpis[].delta ≤ 18, chart.label ≤ 54, chart.labels[] ≤ 5, list.rows[][0] ≤ 21, list.rows[][1] ≤ 23
<DomainSearch width height query="holzwerk-maier" action?="Suchen" pick="In den Warenkorb"
  results={[{ domain: 'holzwerk-maier.de', price?: '1 €', note?: 'im 1. Jahr, dann 12 €', taken?: true }]}  // 3–5, the match first
  tags={['Verfügbar', 'Vergeben']}                                   // the free and the taken tag, verbatim
  ai?={{ product: 'KI Domain-Generator', label: 'KI-Vorschläge für' }}  // AI variant (AppWindow): query = the business, rows = suggestions
/>   // the picked domain lands in a cart bar after the press, where the rows leave room
// budgets DomainSearch: query ≤ 18, pick ≤ 19, results[].domain ≤ 30, results[0].domain ≤ 24, results[].price ≤ 10, results[].note ≤ 23, results[0].note ≤ 21, tags[] ≤ 16, ai.query ≤ 50, ai.label ≤ 58
// (results[0]: the match's row; ai.query: the business in the AI variant)

// the customer's website: the desktop page on the shell, no light area, the areas' shadow
<ContainerShell width height railIcons={['layout', 'pen', 'image', 'color-palette']} areas={[
  <ShellPage name="Holzwerk Maier" headline="Handwerk mit Leidenschaft" cta?="Termin anfragen" photo? text?
    links={['Leistungen', 'Über uns', 'Kontakt']} services={['Küchen', 'Möbel nach Maß', 'Innenausbau']} />,
]} />   // links and services are the brief's words (required, no defaults); no photo: a text-first hero in the site's colour
// budgets ShellPage: name ≤ 28, headline ≤ 58, text ≤ 60, cta ≤ 46, services[] ≤ 24
// its mobile view: the highlight at the frame's bottom-right corner, a phone-proportion page (390 × 844), no device
<MobilePage width={200} pill?="Automatisch mobiloptimiert">
  <MobileSite name="Holzwerk Maier" headline="Handwerk mit Leidenschaft" text?="Möbel nach Maß aus Freiburg." cta="Termin anfragen"
    section?={{ title: 'Leistungen', items: ['Küchen', 'Möbelbau'] }} photo? />
</MobilePage>   // no photo: no image block, the hero in the site's colour; the pill lands under it, clear of its words
// budgets MobileSite: name ≤ 17, headline ≤ 32, text ≤ 48, cta ≤ 15, section.items[] ≤ 10

// the highlight cards
<AiSuggestion label="KI-Vorschlag" title="Angebot nachfassen" text="Hannah Schmitt hat seit 9 Tagen nicht geantwortet." action="E-Mail-Entwurf öffnen" width?={340} badgeSrc? photo? />
// budgets AiSuggestion: label ≤ 50, title ≤ 54, text ≤ 60, action ≤ 34
<IncomingCall who="Laura Fischer" number="Eingehender Anruf · 11:05" take="KI nimmt an" result="Terminanfrage Rezept" subtitle="Notiert für Dr. Weber" width?={330} badgeSrc? />
// budgets IncomingCall: who ≤ 48, number ≤ 32, take ≤ 34, result ≤ 34, subtitle ≤ 40
<StatusCard title="Tobias Richter" line?="Online gebucht" glyph?="calendar" ai? check?           // check: rows tick themselves
  rows?={[{ glyph?: 'calendar', text: 'Di., 15. Dez. · 10:00', value?: '45 €' }]} pill="Bestätigt" width?={330} badgeSrc? photo? />
// budgets StatusCard: title ≤ 50, line ≤ 40, rows[].text ≤ 36, rows[].value ≤ 16, pill ≤ 24
<ControlCard title="Arbeitsspeicher" label?="Cloud Server M" note?="Ohne Neustart" action?="Übernehmen" width?={320}
  steps?={['4 GB', '8 GB', '16 GB', '32 GB']} from?={1} to?={2}                // a slider dragged from → to, or:
  options?={[{ label: 'Wald', colour?: '#0B6E4F' }]} selected?={1} />          // 2–4 choices, one picked
// budgets ControlCard: title ≤ 34, label ≤ 46, steps[] ≤ 11, options[].label ≤ 7, note ≤ 19, action ≤ 16
<DomainCard domain="holzwerk-maier.de" tag="Verfügbar" price="Inklusive" note?="im Paket Plus" action="In den Warenkorb" width?={320} />
// budgets DomainCard: domain ≤ 30, price ≤ 15, note ≤ 32, tag ≤ 9, action ≤ 19
```

## Rolling back the IONOS large format: skills first

**Status (2026-12-17): the rule is removed.** `uds-wireframe/rules/ionos/large-format.md` is deleted and IONOS large is back on the product-frame rules. `MomentLayout` and `momentGeometry` are kept so stored runs still re-render (market re-renders and the Figma export rebuild a run's workspace from the current templates); no rule uses them now. The history below describes the period when the rule existed.

The large format is switched on by `uds-wireframe/rules/ionos/large-format.md` together with `MomentLayout.tsx`, and
the rule's frontmatter carries two keys only agent-svc 287ffae (2026-12-07) and later read: `requires: [templates]`
(the rule matches only when this run's templates are ready) and `replaces: [...]` (while it matches, its 18 listed
product-frame and embed rules are not inlined). An older agent-svc ignores both keys, so the rule fails OPEN there: it
is inlined beside all 18 frame rules and today's product-frame MUST lines, two contradicting instructions in one
prompt, measured at 201,541 chars for an IONOS large AI render with round 1's rule (round 2's is ~7 KB longer), against
~157k with the keys (157,498 chars for an IONOS large AI 1280×960 render, the rule at 20,436 bytes, 2026-12-08) and
~190k without the rule. So the order is fixed both ways: deploy agent-svc, then the moderator, then sync the skills; roll
back the skills (this rule and `MomentLayout.tsx`) FIRST, and only then agent-svc below 287ffae or the moderator. The
moderator cannot see agent-svc's template latch, so with templates latched off it still asks for the large sentence
while agent-svc writes today's texts (a rare incident state; the skills rollback clears it too).
Round 2 couples the repos once more: agent-svc's props block names modules and constants only round-2 skills ship
(`./uds/ionos/interactions` with `INTERACTION_METRICS`, `./uds/ionos/siteLayouts`, `useMomentCursor`), and its
own-cursor gate fails round 1's static-cursor rule. So roll the skills back to pre-large (remove the rule and
`MomentLayout.tsx`), never to a round-1 head.
