---
small: false
styles: [plain, opaque-embed]
requires: [templates]
replaces: [uds-wireframe/rules/shared/demonstration-frame.md, uds-wireframe/rules/shared/floating-card.md, uds-wireframe/rules/shared/constrained-viewport.md, uds-wireframe/rules/shared/connector-line.md, uds-wireframe/rules/shared/placeholder-bars.md, uds-wireframe/rules/ionos/feature-pop-out.md, uds-wireframe/rules/ionos/ai-animations.md, uds-ui-core/rules/shared/frame-anatomy.md, uds-ui-core/rules/shared/wide-format.md, uds-ui-core/rules/ionos/product-frame-color.md, uds-ui-core/rules/shared/embed-preamble.md, uds-ui-core/rules/shared/embed-image-backdrop-full.md, uds-ui-core/rules/shared/embed-image-backdrop-pointer.md, uds-ui-core/rules/shared/embed-color-harmony.md, uds-ui-core/rules/shared/embed-floating-intersect.md, uds-ui-core/rules/shared/embed-interface-asset.md, uds-ui-core/rules/ionos/image-backdrop.md, uds-ui-core/rules/shared/embed-inline-asset.md]
---

# IONOS large format — two board layouts from `MomentLayout`

## 1. When it applies

IONOS low-fidelity illustrations with a side > 512px (not the stage, a device screen or a Figma
reconstruction), plain or with a hybrid photo. No product frame or skeleton page: the brief's key
moment on a few IONOS pieces, as on the designer boards.
`MomentLayout` owns the canvas (navy #0B2A63, or nothing when transparent), the z-order, the
entrances and the cursor, and a default arrangement per canvas shape; you pick the layout and fill
its slots (a movement rearranges them: `movement`, `place`, section 3).

## 2. How the copy becomes the moment

Read the host's copy (`Context:`, `# heading`, body), shown beside the asset. Body: the verb → the
**moment** (a brand moment: the one interaction of section 3 it names); what is acted on or
produced → the **focus**, the one card in front; where it happens or comes from → the **context**
behind it; a finished outcome the body states → the **result**.
Heading and Context give emphasis only.
<!-- omit: hybrid -->
With the brief's `movement:` the moment is that movement's start → end (`shared/movements.md`) on
these pieces; the layout test still picks the family.
<!-- /omit -->

Layout test:

- **Main frame**: the moment happens on a named site or shop (a browser window) or on a named IONOS
  product's own screen (an editor, a dashboard, settings: its app window).
- **Phone frame**: the copy puts it on a phone or in a mobile app and a phone `[mockup]` is listed
  or offered; else main frame.
- **Prompt**: an AI prompt feature: the user describes what they want and AI builds it (a site, a
  page, a text). A conversation (a question and a reply) is a chat in the focused card, never this.
- **Floating elements**: the source is abstract (an inbox, calls, files, contacts), or the body
  states a finished outcome (done, ready, counted), which takes the result card.
- **A claim with no action** (included, secure, stays in Germany) → floating elements: the focused
  card is the object the claim is about (a domain, a mailbox, a server), the claim its `StatusPill`,
  verbatim; a listed `certificate-*` icon may stand in the card when the copy names that certificate.
  No AI marker, no result card, no invented moment.
<!-- omit: hybrid -->
  With a `movement:` no claim card: the movement its claim implies plays on that object, the claim
  its end state's pill (`protect`'s verdict, `grow`'s figure).
<!-- /omit -->
- Precedence: (1) a prompt feature is prompt, even when the copy states the result ("… ist fertig"):
  the window shows it, no result card; (2) any other stated outcome is floating elements, even on a
  named site or product; (3) a copy naming the IONOS product the moment happens in ("in Ihrer
  Managed Nextcloud", "im Webmail") is the main frame with its app (`AppDashboard`, `MailPanes`) on
  every canvas size; a phone or mobile app the copy names stays the phone frame; an abstract source
  is floating elements only when no IONOS product is named.

## 3. The slots

<!-- omit: planner -->
Each slot is a callback that gets its box `b` (`{ w, h }`, board px); size the piece to it:
`width={b.w}`, plus `height={b.h}` where the piece takes one.
<!-- /omit -->

| Layout → prop | `context` (behind) | `focus` (in front) | Also |
|---|---|---|---|
| floating elements → `layout="floating"` | `SubContentCard tone="light" row={{ icon, title, meta }}`: ONE row the template draws and colours (`icon` a plain filled glyph's svgData, never an `ai-*` one or a colour); never its default four bars (too tall for the 92px box) | `FocusCard`, 300 × 150 | `result`: `ResultCard` (`maxWidth={b.w}`) only when the sentence names the result card |
| main frame → `layout="frame"` | `BrowserWindow` (`url` = the copy's domain, else one matching the focused card) or `AppWindow` (`productName` = the product the copy names), holding one site layout | `FocusCard`, 335 × 206 | — |
| phone frame → `layout="phone"` | `DeviceApp`: the listed phone's `file`, `size`, `screen` as printed, `height={b.h}`, a `layout`; none listed: main frame | `FocusCard`, 300 × 150 | — |
| prompt → `layout="prompt"` | `BrowserWindow`: the site AI built, as one site layout | none: `prompt={{ text }}`, the request in ≤ 40 characters (the pill ellipsizes); MomentLayout draws the IONOS prompt pill and types it | `marker="none"` |

<!-- omit: planner, hybrid -->
Any IONOS card with an icon row (the context card, a `place` piece) is `SubContentCard`'s `row`: never
your own icon row or an icon colour. `row`'s `title` / `meta`: the sentence's `the context card
"<title>" / "<meta>"` (`texts.*`); none quoted: bars.
<!-- /omit -->
<!-- omit: hybrid -->
These positions and sizes are defaults: on floating elements pass the brief's `movement:` as
`movement` (MomentLayout arranges the slots for it; its IONOS large recipe says what each holds).
`place` (fractions of the safe area, `{ x, y, w, h? }`) overrides a slot: `focus` (moved or wider;
MomentLayout keeps it ≥ 40 % of the width, on a tall canvas its slot ≥ 45 % of the height),
`context` (`null`: none), `result` (its `y` is ignored: it hangs off the card) and `pieces` (extra
cards, `[{ rect, node: (b) => …, enter? }]`: `gather`'s items); at most three surfaces; prompt takes none.
<!-- /omit -->

- The window's only child is ONE layout from `./uds/ionos/siteLayouts`, by the brief's kind of site
  or app; no wrapper, padding or rows of your own:

  | The brief is about | Window → layout | The sentence's context |
  |---|---|---|
  | a website, local business, café, agency | `BrowserWindow` → `SiteHero` | as a website |
  | a shop, product catalogue | `BrowserWindow` → `ShopGrid` | as a shop |
  | appointments, tables, courses | `BrowserWindow` → `BookingSplit` | as a booking page |
  | a portfolio, maker | `BrowserWindow` → `PortfolioGallery` | as a portfolio |
  | mail, CRM, tickets | a plain `AppWindow` (no `layout`) → `MailPanes` | as a mailbox |
  | another named IONOS product | a plain `AppWindow` (no `layout`) → `AppDashboard` | as a dashboard |

  A hybrid's window is one of the first four, its photo `SiteHero`'s or `BookingSplit`'s `photo`, a
  `ShopGrid` product's or a `PortfolioGallery` tile's; a hybrid on mail or another named IONOS
  product: floating elements, the photo the context card.

  Headings and key labels are words (a name, a headline, two or three items, in the brief's
  language), and so are the brief's `words:` (≤ ~4 text rows per card), the rest bars; placeholders
  are neutral grey (colour only from real photos and the brand's controls and accents).
<!-- omit: planner -->
- Margins: content keeps its container's inset (`FocusCard` 20, a window 12); only the layouts'
  full-width content runs edge to edge (`Bleed`).
<!-- /omit -->
- `FocusCard` (padding 20, gap 12) fits its content: it grows to hold its head row and one block,
  past `height={b.h}` (the slot's) within the canvas; MomentLayout keeps it on its slot. Inside, in
  this order:
  - a head row: a disc with the initials or a filled icon, the name over one line, a status the
    copy states as its pill;
<!-- omit: planner -->
    `HeadRow` (`./uds/ionos/HeadRow`) draws it from words: `title`, `line`, `icon` (else
    `initials`), `pill={texts.status ? { label: texts.status, shown } : undefined}` (`shown`: its
    0–1 fade); never a head row, disc or pill of your own. A pill too wide beside the name takes its
    own line; MomentLayout moves your points and overlay with the block;
<!-- /omit -->
  - then ONE block: the movement's moving part (its IONOS large recipe; `AiTextLines` from
    `./uds/ionos/parts`), or `InlineAiThinking focused={false} compact width={b.w - 40}` (AI work;
    with a `movement:` only a `write`'s start), or a chat
    (`ChatBubble`s, `maxWidth={b.w - 40}`: `from="self"` the person, `from="ai"` the AI's reply,
    last), or a brand moment's ONE interaction (below), or a `KitProgress` (`./kit`) for a progress
    with no action; never hand-built.
  - Every card has the head row, then its block. A chat: the two bubbles in one `div` (`display:
    'flex'`, `flexDirection: 'column'`, `gap: 8`); the person's bubble is the copy's quoted request
    verbatim (never shortened or paraphrased), `lines={3}`; the AI reply (`lines={2}`) is the copy's
    own outcome words (or what the assistant does, in the copy's words), never an invented success
    sentence. The clamps only stop runaway text: a normal quote shows whole.
    A claim card: the object's head row (no pill; a listed
    `certificate-*` icon the copy names takes the disc's place), then the claim as
    `StatusPill size="l" tone="success"`.

The interaction is the one the copy's action names (an action no row fits: a press, labelled with
the copy's verb as written); pieces from `./uds/ionos/interactions`, `Kit*` from `./kit`,
`IllustrationButton` from its own file. The cursor clicks the control unless the row says more. A
copy that names no action the reader performs never gets a button, a cursor or a verb the copy does
not say: with no `movement:` it is a show moment (the first row).
<!-- omit: hybrid -->
With a `movement:` such a copy plays the movement its claim implies (section 2), and the table draws
only its start state (the press that starts a `write`, a typed query) or an `act` moment; its cue
words no longer pick the moment.
<!-- /omit -->

| Interaction | The copy's action | Pieces |
|---|---|---|
| show (no action) | none: a claim, a feature, a number | the claim card: the copy's claim (a stated number too) verbatim as `StatusPill size="l" tone="success"`; a stated progress `KitProgress`; no cursor |
| press | start, export, send, book, publish | `IllustrationButton size="m"` |
| switch on | activate, enable, turn on | `KitSwitch` |
| choose an option | pick a slot, plan, size | `OptionChips` (a hover pass first) |
| drag & drop | upload, move, sort, attach | `DropZone`; `FileChip` as `carry`, `down` at it, `up` on the zone |
| pick from a list | open a mail, order, contact | `ListRows` |
| type | search, enter a domain, fill a form | `TextField` (`value` as typed, `caret` blinking while typing: 15 frames on, 15 off); a click into it, the copy's value typed; ends on the typed value: no send or submit press, no button the copy does not name |
| drag a control | set storage, budget, quantity | `Slider`; `down` on the handle, `up` at the value |
| select box | a billing period, plan, region, language | `SelectField` + `MenuList`; a click opens, one picks |
| dropdown menu | share, download, move, archive an item | `MoreButton` + `MenuList`; a click opens, one picks |
| switch tabs | view by day, week, month | `KitTabs` |
| tick boxes | add-ons, packages, permissions | `CheckRows`; a click each (≤ 2) |
| search with suggestions | find an address, product, contact | `TextField search` + `MenuList`; a click into it, one on a suggestion |
| expand a section | FAQ, details, a settings group | `AccordionRows` |

Overlaps: acting on an existing item (share, move, download, archive) → dropdown menu; moving or
uploading one into place → drag & drop; 2–4 visible values → option chips, a field with a list →
select box; free text → type, a found item → search with suggestions.

List-type interactions (select box, dropdown menu, search with suggestions, pick from a list, tick
boxes, expand a section) keep the head row (a dropdown's `MoreButton` at its end). Caps: 3 menu
options or suggestions; 3 rows, tick boxes or sections in 335 × 206 (2 when the picked row opens),
2 in 300 × 150. A `MenuList` goes in `focusOverlay`, never in the card: a `div` with `position:
absolute`, `left`/`right` 20, `top` 4 below its field or button (card px); it may pass the card's
edge, inside the canvas. Opened upward: `from="bottom"`, `bottom` = `b.h` − the field's top + 4.

<!-- omit: planner -->
- A text field is `TextField`, never `KitSearchInput` or `KitDomainSearch` (they draw an `<input>`,
  which the vector loses).
- Switch tabs: under `KitTabs` a small view (2 rows or a few bars) shows the first tab's sample
  content and crossfades (≤ 8 frames) to the picked tab's on its `done`.
- A menu: after a menu pick the menu closes and the picked action shows on its item (a row state, a
  chip or the result card); the card's content never fades, dims or dismisses.
- Selection: nothing is selected before the press; `OptionChips` and `ListRows` take `selected` from
  the point's `done`.
<!-- /omit -->

## 4. The composition

<!-- omit: planner -->
The root is the composition setup's `data-brand` wrapper and `ThemeProvider`, holding
`<MomentLayout>` alone: no background, box, scale or position of your own.

```tsx
import { Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { svgData as icon } from '@ionos-web-design-system/icon/system/filled-envelope';
// MomentLayout, FocusCard, HeadRow, SubContentCard, InlineAiThinking, ResultCard: './uds/ionos/<Name>'; AiTextLines: './uds/ionos/parts'
// `write` with words (`texts.draft`): thinking lines, its first line typed by 60 %, then AiTextLines; none: thinking only
const frame = useCurrentFrame();
const { durationInFrames: d } = useVideoConfig();
const fade = interpolate(frame, [0.45 * d, 0.6 * d], [0, 1],
  { easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
const draft = Array.from(texts.draft ?? '');
const typed = draft.slice(0, Math.round(fade * draft.length)).join('');
<MomentLayout layout="floating" transparent={transparent}
  context={(b) => <SubContentCard tone="light" width={b.w} row={{ icon, title: texts.contextTitle, meta: texts.contextMeta }} />}
  focus={(b) => (
    <FocusCard ai width={b.w} height={b.h}>
      <HeadRow title={texts.contact ?? ''} line={texts.address} pill={texts.status ? { label: texts.status, shown: fade } : undefined} />
      {texts.draft && frame >= 0.45 * d ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 15 }}>{typed}
          <div style={{ opacity: fade }}><AiTextLines width={b.w - 40} /></div></div>
      ) : <InlineAiThinking focused={false} compact width={b.w - 40} />}
    </FocusCard>
  )}
  result={(b) => <ResultCard title={texts.resultTitle ?? ''} subtitle={texts.resultSubtitle} maxWidth={b.w} />}
  marker="badge" badgeSrc={staticFile('ai-badge-l-aus.png')} />
```

Every visible word comes from `texts.*`, sample content too, so a market re-render translates it. A
still: `still` on `MomentLayout` and `useMomentCursor(points, true)`, and `shimmer={0}` on
`InlineAiThinking` and an AI `ChatBubble`.

A brand press: the button and its pill read the point's phase, never a clip share.

```tsx
// + BrowserWindow, IllustrationButton: './uds/ionos/<Name>'; SiteHero: './uds/ionos/siteLayouts'; useMomentCursor: './uds/ionos/MomentCursor'
const points = [{ x: 167, y: 86, at: 0.4, act: 'click' }] as const; // card px
const [btn] = useMomentCursor(points);
const shown = Easing.bezier(0.16, 1, 0.3, 1)(Math.min(1, (btn?.since ?? 0) / 8));
<MomentLayout layout="frame" transparent={transparent}
  context={(b) => <BrowserWindow url={texts.domain ?? ''} width={b.w} height={b.h}><SiteHero name={texts.site ?? ''} headline={texts.headline ?? ''} /></BrowserWindow>}
  focus={(b) => (
    <FocusCard ai={false} width={b.w} height={b.h}>
      <HeadRow title={texts.item ?? ''} line={texts.detail} pill={texts.status ? { label: texts.status, shown } : undefined} />
      <IllustrationButton size="m" label={texts.verb ?? ''} press={btn?.press} />
    </FocusCard>
  )}
  marker="none" cursor={{ points /* + src: staticFile('cursor.png') when listed */ }} />
```

A select box: its menu in `focusOverlay`, past the card's edge.

```tsx
import { svgData as icon } from '@ionos-web-design-system/icon/system/filled-calendar';
// + SelectField, MenuList: './uds/ionos/interactions'
const pts = [{ x: 150, y: 86, at: 0.3, act: 'click' }, { x: 120, y: 148, at: 0.45, act: 'click' }] as const;
const [field, pick] = useMomentCursor(pts);
const open = pick?.done ? 0 : Math.min(1, (field?.since ?? 0) / 6);
<MomentLayout layout="floating" transparent={transparent}
  context={(b) => <SubContentCard tone="light" width={b.w} row={{ icon, title: texts.contextTitle, meta: texts.contextMeta }} />}
  focus={(b) => (
    <FocusCard ai={false} width={b.w} height={b.h}>
      <HeadRow title={texts.item ?? ''} line={texts.detail} />
      <SelectField value={(pick?.done ? texts.picked : texts.value) ?? ''} open={open} focused={open > 0} />
    </FocusCard>
  )}
  focusOverlay={() => (
    <div style={{ position: 'absolute', left: 20, right: 20, top: 108 }}>
      <MenuList options={[texts.value ?? '', texts.picked ?? '', texts.other ?? '']} hover={(pick?.hover ?? 0) > 0.5 ? 1 : -1} open={open} />
    </div>
  )}
  marker="none" cursor={{ points: pts }} />
```
<!-- /omit -->
<!-- omit: planner, with-movement -->
A show moment (the copy names no action, no `movement:`): the claim card, no button and no cursor.

```tsx
import { svgData as icon } from '@ionos-web-design-system/icon/system/filled-globe';
const frame = useCurrentFrame();
const { durationInFrames: d } = useVideoConfig();
const shown = interpolate(frame, [0.25 * d, 0.4 * d], [0, 1],
  { easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
<MomentLayout layout="floating" transparent={transparent}
  context={(b) => <SubContentCard tone="light" width={b.w} row={{ icon, title: texts.contextTitle, meta: texts.contextMeta }} />}
  focus={(b) => (
    <FocusCard ai={false} width={b.w} height={b.h}>
      <HeadRow title={texts.item ?? ''} line={texts.detail} />
      {texts.claim ? (<div style={{ opacity: shown, transform: `translateY(${6 * (1 - shown)}px)` }}>
        <StatusPill tone="success" size="l" label={texts.claim} />
      </div>) : undefined}
    </FocusCard>
  )}
  marker="none" />
```
<!-- /omit -->

<!-- omit: planner -->
### `gather`

A movement's arrangement (`gather`): `movement` puts the overview card right, no context card; two item cards converge into its rows.

```tsx
// + ListRows: './uds/ionos/interactions'
const { durationInFrames: d } = useVideoConfig();
const t = interpolate(useCurrentFrame(), [0.3 * d, 0.55 * d], [0, 1],
  { easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
const items = [texts.itemA ?? '', texts.itemB ?? ''];
const item = (i: number) => (b: { w: number }) => (
  <div style={{ opacity: 1 - t, transform: `translateX(${(i ? 140 : 180) * t}px)` }}>
    <SubContentCard tone="light" width={b.w}><div style={{ fontSize: 15, fontWeight: 600 }}>{items[i]}</div></SubContentCard>
  </div>);
<MomentLayout layout="floating" movement="gather" transparent={transparent} context={() => null}
  place={{ pieces: [{ rect: { x: 0.02, y: 0.12, w: 0.3 }, node: item(0) }, { rect: { x: 0.08, y: 0.58, w: 0.3 }, node: item(1) }] }}
  focus={(b) => (
    <FocusCard ai={false} width={b.w} height={b.h}>
      <HeadRow title={texts.overview ?? ''} line={texts.detail} />
      <ListRows rows={items.slice(0, Math.round(2 * t)).map((title) => ({ title, line: '' }))} />
    </FocusCard>
  )}
  marker="none" />
```
<!-- /omit -->
<!-- omit: planner, hybrid -->

### `set-up`

`movement="set-up"` drops the context card; a named input (the first `words:`) types into a `TextField` in the card, no
cursor; then the steps tick under it, the done word the pill; none named: the steps alone.

```tsx
// + TextField, CheckRows: './uds/ionos/interactions'
const frame = useCurrentFrame();
const { durationInFrames: d } = useVideoConfig();
const value = Array.from(texts.input ?? '');
const n = Math.round(value.length * interpolate(frame, [0.3 * d, 0.42 * d], [0, 1],
  { easing: Easing.bezier(0.16, 1, 0.3, 1), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
const steps = [texts.stepA, texts.stepB, texts.stepC].filter((s): s is string => !!s);
const tick = (i: number) => (texts.input ? 0.45 : 0.3) * d + 6 * (i + 1);
const shown = Math.min(1, Math.max(0, (frame - tick(steps.length - 1)) / 8));
<MomentLayout layout="floating" movement="set-up" transparent={transparent} context={() => null}
  focus={(b) => (
    <FocusCard ai={false} width={b.w} height={b.h}>
      <HeadRow title={texts.item ?? ''} line={texts.detail} pill={texts.status ? { label: texts.status, shown } : undefined} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {texts.input ? <TextField value={value.slice(0, n).join('')} caret={n < value.length && Math.floor((frame - 0.3 * d) / 15) % 2 === 0} /> : null}
        <CheckRows rows={steps} checked={steps.map((_, i) => frame >= tick(i))} />
      </div>
    </FocusCard>
  )}
  marker="none" />
```
<!-- /omit -->

## 5. Motion

<!-- omit: planner -->
`MomentLayout` runs every entrance (the focused card lands 10–25 %, `place` pieces with it or from
their `enter`, the result card 60–70 %; prompt: the pill types, then the site builds) and the Hold
from 70 %; here it replaces the shared motion rule's beats. Only the moment moves:
<!-- /omit -->
<!-- omit: planner, hybrid -->
- With the brief's `movement:`, beats per movement on that clock (its IONOS large recipe): its start
  is in place as the focused card lands (a press that starts it: the cursor's action, ~0.4); it plays
  30–60 %, each step on the entrance curve (`interpolate`): words type (~2 frames a character, or
  faster: done by 60 %), rows narrow or lift, checks tick 5–8 frames apart, cards converge, the figure
  counts up; `answer`'s AI `ChatBubble` thinks and streams by itself. No CSS animation, entrance,
  loop or exit of your own.
- The context card's row animates itself (a ring 15–35 %, a check 60–70 %): add nothing to the
  context card.
<!-- /omit -->
<!-- omit: planner, with-movement -->
- No `movement:` (a hybrid): the AI pieces on their own clocks (`InlineAiThinking` writes on
  25–45 %, an AI `ChatBubble` thinks, then streams its reply 45–60 %; pass no `shimmer` or `start`),
  the controls on the cursor (below); nothing else animates: no entrance, loop, transform or CSS
  animation of your own.
<!-- /omit -->

<!-- omit: planner -->
A `StatusPill` that is the moment's outcome fades in (`HeadRow`'s `shown`; a claim's through a
wrapping `div`: opacity, ≤ 6px rise, entrance curve): an AI moment's at 45–60 %, a claim's at
25–40 %, a brand interaction's over ~8 frames from the action point's `since`, never before the
action (a set value or a check shows at `done`). A looping render: `loop` on `MomentLayout` (it
fades the board out at the end).

The cursor: a brand interaction (or a focused AI button) has exactly one, `MomentLayout`'s
`cursor={{ points }}`, plus `src: staticFile('cursor.png')` only when `cursor.png` is listed (else the
template's arrow); an AI block, a chat, a show moment and the prompt layout have none. A movement has
one only for an `act` moment or the press that starts it. One cursor, one interaction (its row's clicks):

- `points`: each target's centre in the focused card's px from the props block's metrics (a row's top
  plus half its height; the block starts at y 68 under the head row; a `down` point may lie outside
  the card), `at` the clip share it arrives (the first ~0.3, the action by ~0.5; a suggestion
  ≥ 8 frames after its typed text ends), `act`: `click`, or `down` then `up` (a drag); none: a hover
  pass, which sets no state.
- The template moves it; on a still it rests and every point is done.
- Your controls read `useMomentCursor(points)` (`./uds/ionos/MomentCursor`, the same `points`), one
  phase per point (`travel` 0–1 into it, `since` frames after its `done`): the new state from `done`
  (on, checked, picked, the active tab), hover where `hover > 0.5`, a button's `press` from `press`.
  Continuous values follow the cursor: a slider's `value` and a drop zone's `over`
  from the `up` point's `travel`; typed text (a character per ~2 frames), a drop's `progress` (over
  ~0.15 of the clip) and the `open` of a menu, an `AccordionRows` or a `ListRows` row
  (`Math.min(1, since / 6)`; suggestions once typed) from the `since` of the point that starts them; a
  menu closes on the chosen option's `done`.
- `rest`: for row pieces (tick boxes, list rows, sections, a menu pick) pass the cursor's `rest` in
  the clear space right of the rows, `{ x: b.w - 36, y: <the last row's centre + 10> }`, so the tip
  never covers a label; without it the template drifts it off the control.
<!-- /omit -->

## 6. Labels

Claims, counts, statuses and outcome phrases are only the copy's own words, verbatim, or the brief's
`words:` (a movement's done word, reason, verdict or figure): the `StatusPill` label, the result
card's title and subtitle (the body's outcome phrase, split at its natural break; each ≤ ~5 words,
never a whole sentence), a site or product the copy names. A pill only when the copy or the `words:`
state that status word or phrase (`pill={texts.status ? … : undefined}`); never a participle made
from its verb ("leitet weiter" is no "Weitergeleitet"): with no status in the copy the outcome is
the control's own new state (switch on, field filled, row open, headline changed), never a pill. The
result title is the count phrase alone (count, noun, participle as written; no prefix like
"Heute:"), ≤ 26 characters, else the shortest verbatim count phrase. A control's label is the copy's
own phrase for it, never a bare verb or fragment: a switch names the setting it turns on, a button
the copy's verb phrase as written (its own form: no synonym, participle or status), quoted in the
sentence; no verb in the copy, no button (a show moment). In the focused card and the window
plausible sample content may fill what the copy implies: a contact's name (from the brief's
`words:`, never your own) and address, a chat (section 3's), a file name, a site's name, headline
and items (a shop's prices, a dashboard's figures), option values, rows and menu items, the prompt's
request (the copy's example when it quotes one); a subline or option value is never a status. Never,
in the focused card, a price, count or claim the copy does not state, the heading or the body
sentence.

## 7. AI and the one marker

- AI feature: exactly one marker. Floating, frame, phone: `marker="badge"` with
  `badgeSrc={staticFile('ai-badge-l-aus.png')}` and `FocusCard ai` (the AI glow). Prompt: the pill's
  send button is the marker, `marker="none"`. A focused AI button (`concept="ai"`) as the moment:
  `marker="none"`.
- The AI gradient only on the focused AI action and AI-generated content (thinking lines, the AI
  bubble); no sparkle icons.
- `ai-badge-l-aus.png` not listed among the Brand elements: `marker="none"`, never a drawn badge.
- Non-AI (brand): `marker="none"`, `FocusCard ai={false}` (the float shadow), no
  `InlineAiThinking`, no `from="ai"` bubble (a reply is `from="self"` too), no AI gradient or glow.

## 8. Hybrids, client sites, transparent

- A hybrid (`[HYBRID EMBED CONTRACT]`, whatever its `Style:`): the photo is the offered asset file,
  `staticFile('<slug>.<format>')`, its focal subject in view, never redrawn, keyed or masked,
  contained in its slot. Every embed style (inline-asset too) means this placement here: in the main
  frame the layout's photo (section 3's hybrid line) or, in floating elements, the context card
  (`<Img>`, `objectFit: 'cover'`, radius 16, filling the box).
  Never full-bleed or the canvas, never inside the focused card.
- A client's site (the CLIENT SITE line): a catalog site that line names fills the browser window,
  else the layout of the site's kind with the client's words; the window, the focused card and the
  pieces stay IONOS.
- Transparent (`transparent`, or the "Transparent background." cue): pass `transparent` to
  `MomentLayout` (it paints nothing); the pieces keep their own shadows; add no background.

## 9. Anti-patterns

- The old product frame or a skeleton page beside these pieces; navigation and sidebars only inside
  the six layouts.
- `KitSkeleton`; a hand-built focused card, window, layout, control, menu, prompt pill or badge; a
  `PromptWindow` of your own (the prompt layout draws it).
- A cursor of your own (drawn, animated, `cursor.png` as an `Img`); two cursors or interactions.
- Two AI markers; a marker, glow or AI gradient on a non-AI feature.
- A second focused card, pill or result card; an invented outcome.

## 10. The planner sentence

The planner's `illustrationBrief.feature` opens with exactly this sentence, then a short motion beat:

```
IONOS large moment (floating elements|main frame|phone frame|prompt): <focus> over <context> [with <result>]; the moment: <what acts> (AI|brand); movement: <id>; words: "<a / b>"; labels: <the copy's words, or none>.
```

- Layout: the section 2 test. Codegen maps it: floating elements → `layout="floating"`, main
  frame → `layout="frame"`, phone frame → `layout="phone"`, prompt → `layout="prompt"`.
- `<focus>`: the focused card by its quoted title, with its pill and block (prompt: the pill and its
  request). `<context>`: the light card; the browser window and its domain or the product's app
  window (a plain `AppWindow`, no `layout`), as its section 3 layout; or the phone. `<result>`: `the result card "<title>" / "<subtitle>"`, floating only, each ≤ ~5 of the copy's words, never a whole sentence.
<!-- codegen:omit -->
- The light card: `the context card "<title>" / "<meta>"`, where the moment starts (the incoming call,
  the list being searched, the site being read, the old figure), the copy's words, the title ≤ 3
  words and ≤ ~20 characters, the meta ≤ 4 words, never a generic inbox; a hybrid: the photo, no words.
<!-- /codegen:omit -->
- `<what acts>`: AI work as the AI block or bubble; a brand moment as section 3's interaction and the
  control's quoted label: the cursor presses the "<the copy's verb>" button, picks "<an option>" in
  the select box; a show moment as the claim card showing "<the copy's claim>" (no `movement:`); a
  movement as its start → end (a claim: its end state's pill).
- `movement:`, `words:`: only when the LARGE-FORMAT line asks (never a hybrid): the movement
  (`shared/movements.md`) and its real words, ` / `-separated, names from the plan's SAMPLE NAMES.
- `labels`: section 6's verbatim words (a control's phrase, a show moment's claim); sample content is not
  a label.

<!-- codegen:omit -->
Examples (the boards): each `<…>` is a slot this brief's copy fills; sample names come from the plan's
SAMPLE NAMES, never from an example.

- **765:6226** (an AI mail assistant with a count) → IONOS large moment (floating elements): the "<a sender's name>" mail card with the "<the copy's status>" pill, an AI block and the ai-badge over the context card "<the mail it answers>" / "<its subject>" with the result card "<the copy's count phrase>" / "<its second clause>"; the moment: the AI block starts the draft, its first line types, then the count lands below it (AI); movement: write; words: "<the draft's first words>"; labels: <the copy's status>, <the copy's count phrase>, <its second clause>.
- **765:6210** (an AI chat on a café's website) → IONOS large moment (main frame): the "<the café's name>" chat card with the visitor's bubble "<a short question>", the AI reply "<a one-line answer>" and the ai-badge over the browser window <the café's domain> as a website with the café's photo; the moment: the AI bubble thinks, then streams its reply (AI); movement: answer; words: "<the question / the reply's first words>"; labels: none.
<!-- /codegen:omit -->
