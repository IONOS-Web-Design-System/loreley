---
small: true
styles: [plain, opaque-embed]
---

# IONOS small format — four layouts from the IONOS pieces

## 1. When it applies

IONOS canvases with **both sides ≤ 512px**, in place of `shared/small-format.md`.

## 2. How the copy becomes the picture

Read the host's copy (`Context:`, `# heading`, body), shown beside the asset.

Body: the verb or result → the **moment** and the layout (test below); with the brief's `movement:`,
the moment is its start → end (`shared/movements.md`); what is acted on or produced → the **focus**,
the one element in front; where it lands or comes from → the **context**, the card behind; named
items, the control, the parts → the **pieces**. Heading, Context → emphasis.

Layout test: a user action on one control → key moment (interaction); a finished outcome (done, ready, counted) → key moment (result) plus a separate result card over the focused card, also when it shows the deliverable, the outcome phrase its label, even with several items or in a named app; several items handled together (upload, import) → floating pieces; an AI result (summary, reply, draft) → key moment (result) when the result is a card, moment in app when it lives inside a named app or channel (E-Mail, phone, a tablet app); a lasting claim with parts (compliant, secure, included) → icon story. A user action wins over a process, a process over a claim.

<!-- omit: planner -->
## 3. Canvas

- Root background: `linear-gradient(180deg, #02102B, #003D8F)`, top to bottom; transparent only per section 9.
- Nothing wraps the composition: a 432×432 box in board px, centred and scaled to the shorter side (section 9); only moment in app's window (or mockup) runs past it to the canvas edge.
- The focused element (moment in app: the window's bar; the window is cut), every label and the cursor stay ≥ 8% inside the canvas; the marker ≥ 5%.
<!-- /omit -->

## 4. The four layouts

<!-- omit: planner -->
Shares of the shorter side, px on the 432 box: defaults a movement may override, within section 3 and the small-canvas guardrails.
<!-- /omit -->

| Layout | Picture | Pieces | Proportions |
|---|---|---|---|
| **Icon story** (765:5803) | A light hub disc with the claim's mark (section 5); solid white connectors to 2–3 blue discs for its parts. No card, no glow. | drawn hub, discs, connectors | hub ~37% (159), centre 50% / 35%; discs ~17% (74), centres 24% / 62%, 50% / 75%, 76% / 62%; connectors ~1.5% thick |
| **Key moment** (765:5804, 765:5805, 765:5806) | A context card behind (where the result lands: a calendar, an inbox), a white focused card in front with the one real control, the finished result or the movement's moving part. | `SubContentCard`, `AiThinkingCard`, `IllustrationButton`, cursor | focus ~51% wide (222) for a control, up to ~70% × 45% (300 × 196) for a result, centre ~52% / 60%; context ~61–77% wide (264–331), its top 20–25% above the focus's, its left edge ~9–13% further left |
| **Floating pieces** (765:5807) | 2–3 white item pills stepping down to the left, the button centred below. | drawn pills, `IllustrationButton`, cursor | pills hug their label, ≥ 45% × 14% (192 × 62), the top one's corner at 35% / 20%, each next ~7% further left and ~16% lower; button ~5% below the last pill |
| **Moment in app** (770:9378) | An app window cut by the bottom edge with the feature's own content (rows ending in inline AI thinking blocks for AI work); the ai-tile overlaps its right edge. | `AppWindow`, `InlineAiThinking`, `AiTile` | window ~62% wide (270), top ~20%, left ~13%; rows every ~22%; ai-tile ~35% (M ×1.3), half its width over the window's right edge, centre ~67% down |

<!-- omit: planner, hybrid -->
Key moment by movement (the brief's `movement:`; it replaces the key moment's proportions above; centre x / y):

| Movement | Focus (w × h, centre) | Context card | Floating piece |
|---|---|---|---|
| `answer` | 64% × 56% (276 × 242), 56% / 54% | none | — |
| `find` | 78% × 58% (337 × 251), 50% / 48% | none | — |
| `write` | 64% × 44% (276 × 190), 58% / 62% | what it answers, 56% wide (242), top-left 8% / 12% | — |
| `set-up` | 52% × 58% (225 × 251), 46% / 52% | none | the done word's `StatusPill` on the card's top-right corner |
| `spot` | the lifted row, 66% × 22% (285 × 95), 58% / 70% | the list, 70% × 58% (302 × 251), top-left 8% / 8% | — |
| `suggest` | 56% × 34% (242 × 147), 62% / 70% | the current item, 66% wide (285), top-left 8% / 10% | — |
| `connect`, `gather` | the key moment above | the key moment above | — |
| `build` | 66% × 48% (285 × 207), 54% / 62% | none | the request or picked chip, a pill 48% wide (207), top-left 10% / 12% |
| `protect` | 60% × 36% (259 × 156), 50% / 44% | none | the verdict `StatusPill` with its shield, centred under the card (50% / 76%) |
| `grow` | 72% × 36% (311 × 156), 50% / 56% | none | — |
| `act` | the key moment above | the key moment above | — |
<!-- /omit -->

<!-- omit: planner -->
- A still is the end frame (the movement's still): result in place, marker landed, any cursor's tip at its press point, the control's lower right (~90% across, ~85% down), off the label.
<!-- /omit -->

<!-- omit: planner -->
## 5. Pieces

Templates: `./uds/ionos/<Name>` (a movement's `TextField`, `ListRows`, `CheckRows`, `OptionChips`: `./uds/ionos/interactions`), props only, never restyled. Brand elements: `staticFile()`.

| Piece | Use | Fallback (none shipped) |
|---|---|---|
| `AiThinkingCard` | the focused card: `title` = the real label, `children` = the control or result. AI: `state="process"` (AI glow; no `children` = thinking lines); an AI result swaps `children`, never `state`. Non-AI: `state="result"` | white card, radius 16, padding 20 |
| `SubContentCard` | the context, toned by prominence on any canvas: `tone="dark"` dim background; `tone="light"` what the moment acts on and must be read. Default bars; an icon row (a glyph beside words or bars: the key moment's context card, a piece) is always `row` (`{ icon, title?, meta? }`, a plain glyph, never `ai-*`): the template draws and colours it, never your own row or an icon colour; real words, else bars. `children` for other content (a calendar grid, bar-toned) | #2E4360 / #F4F7FA card, #718095 / #D7D7D7 bars |
| `IllustrationButton` | every button, `size="m"`, blue; `concept="ai"` only when the moment sentence makes the AI button the moment (then no ai-badge or ai-tile) | #1474C4, radius 8, 36px high |
| `AppWindow` | moment in app only; `productName` = the app the body names; `height={432 * Math.max(width, height) / Math.min(width, height)}`. | 30px #003D8F bar on white |
| `InlineAiThinking` | AI work in the window or the focused card, `focused={false}` | #FAE7FE, dashed #D746F5 |
| `AiTile` | moment in app's highlight, `size="m"`, `label` = the feature's real name | AI-gradient tile, radius 16 |
| `ChatBubble`, `StatusPill`, `ResultCard` | a chat, a status the body states, a finished outcome's ✓ summary | none |
| `cursor.png` | the only pointer, at its listed size; on the box, never inside a card; a parent scales it ×1.3 from its tip (`transformOrigin: 'top left'`) and presses it | absent: a plain arrow |
| `ai-badge-m-aus.png` | the ai-badge, M on the box: centre on the focused element's top-right corner (a disc: its upper-right rim); on a card as `badgeSrc={staticFile('ai-badge-m-aus.png')}` | not listed: a 40px disc, 90° #D746F5→#8212C2, white 24px filled-sparkles |

- Button and ai-tile at ~1.3× (765:5805: 128 × 47): an outer flex `div` reserves the scaled box (button: its row × 47; tile: 156 × 156); an inner `div` at its top centre takes `transform: scale(1.3)`, `transformOrigin: 'top center'`; never the props.
- Drawn pieces. Hub: #DBEDF8. A listed `certificate-*` icon IS its claim mark: centred, ~60% of its diameter, no extra word or glyph, never a system icon or a drawn mark; else its word or glyph, #003D8F. Discs: #1474C4, white filled glyph ~50%. Pills: white, radius 8, 62px high, `width: 'fit-content'`, `whiteSpace: 'nowrap'`, 16px padding, min 192; the label whole with its extension, never cut (too wide: scale the cluster); a 38px #DBEDF8 tile with a #1474C4 glyph, 16px semibold #001B41 label. Glyphs: filled system icons (`# Icon name index`); a named service: its catalog logo if listed, never a drawn one.
- AI glow `0 0 16px rgba(215,70,245,.7), 0 0 64px 8px rgba(215,70,245,.55)`; float shadow `0 10px 15px -3px rgba(0,0,0,.1), 0 4px 6px -4px rgba(0,0,0,.1)`. Pills sharing one glow get it once, on same-size shapes under them all.

## 6. AI colour and the one marker

AI rule: the AI gradient only on the focused / highlighted AI action (buttons included); normal interactions use the blue illustration button; exactly ONE AI marker — the ai-badge on the focused element's top-right corner, OR the ai-tile, OR the focused AI button, OR a standalone AI thinking card (which carries its badge); never on a non-AI feature; no extra sparkle icons. AI-generated content (thinking lines, AI label, generated bubble) may carry AI colour.

- Marker by layout: the ai-badge on the focused card, the top pill or the hub; the ai-tile in moment in app; else the AI button the sentence makes the moment.
- The AI glow is on the focused element only, never in icon story.
- Non-AI: no marker, AI glow or AI gradient; the focus has the float shadow.

## 7. Labels

Every visible word is the body's own, verbatim (but the brief's `words:`, content that may be sample data): a noun, a named service (Google Kalender), the
button's verb (Verbinden), in floating pieces a plain item instance (Preisliste.pdf), or
a result card's title and subtitle: the body's outcome phrase, verbatim, split at its natural break. At most 3 labels plus the button's verb, all from `texts.*`; other text
is skeleton bars. Never the heading, the body sentence (but a result card's), a status word (but a status pill's), a price, an
invented claim or a paraphrase. A calendar's weekdays and dates are structure, not labels.

## 8. Unlimited badge

Never placed: no context is defined yet.

## 9. Transparent canvas; light scheme

A transparent render (`transparent`, or the "Transparent background." cue): root background
`'transparent'`, every piece stays; the context is `SubContentCard tone="light"` whatever its
prominence; white pieces without a glow get the float shadow; connectors take #001B41 at ~40%; the AI glow stays.

The cluster is always light:

```tsx
const { width, height } = useVideoConfig();
<AbsoluteFill style={{ background: transparent ? 'transparent' : 'linear-gradient(180deg, #02102B, #003D8F)' }}>
  <div data-brand="ionos" data-platform={platform} data-color-scheme="light"
    style={{ position: 'absolute', left: '50%', top: '50%', width: 432, height: 432,
      transform: `translate(-50%, -50%) scale(${Math.min(width, height) / 432})` }}>
    {/* the layout, in board px */}
  </div>
</AbsoluteFill>
```

## 10. Hybrid

A hybrid's photo is the context layer: a radius-16 photo card (`objectFit: 'cover'`, never
redrawn), never full-bleed or inside the focused element: the context card's place (key moment),
behind the hub or pills offset up-left (icon story, floating pieces), the window's content (moment in app).

## 11. Anti-patterns

- A `KitButton` or `PromptWindow` here.
- A product window, browser bar, sidebar or header outside "moment in app"; a UI shrunk to fit.
- More than one focused element or glow.
- A hand-drawn cursor, badge, button, card or window where a piece or Brand element exists; the heading or body sentence in the asset.
<!-- /omit -->

## 12. The planner sentence

The planner's `illustrationBrief.feature` opens with exactly this sentence, then a short motion beat:

```
IONOS moment (icon story|key moment|floating pieces|moment in app): <focus> [over <context>] [with <pieces>]; the moment: <what acts> (AI|brand); movement: <id>; words: "<a / b>"; labels: <0–3 real words from the body, or none>.
```

- Layout: the section 2 test. `movement:`, `words:`: only when the SMALL-FORMAT line asks (never a hybrid). A button is named with its verb in quotes; the verb is not a label.

<!-- codegen:omit -->
Examples (the boards):

- **765:5803** (a claim with parts) → IONOS moment (icon story): the "DSGVO" hub disc ringed by EU stars with three blue discs (shield with §, shield with check, shield with lock) on white connectors; the moment: the hub lands, the connectors draw, the discs fade in (brand); movement: protect; words: "<the copy's verdict word>"; labels: DSGVO.
- **765:5805** (connect a calendar) → IONOS moment (key moment): the "Google Kalender" card with its logo and the "Verbinden" button over a dim calendar card with the cursor and the ai-badge; the moment: the cursor presses "Verbinden", appointments appear in the calendar card (AI); movement: connect; words: "Google Kalender"; labels: Google Kalender.
- **765:5806** (a call summary) → IONOS moment (key moment): the "Anruf-Zusammenfassung" card with three bullet lines over a dim inbox card with the ai-badge; the moment: after its thinking lines the summary writes itself (AI); movement: write; words: "<the summary's first words>"; labels: Anruf-Zusammenfassung.
- **765:6226** (a mail count) → IONOS moment (key moment): the "Mail" card with the count beside its bar over a dim inbox card with the ai-badge and the result card "312 Mails beantwortet" / "94 warten auf Ihre Freigabe" (a count only if the body states it); the moment: the count rises to 312 (AI); movement: grow; words: "312 / 94"; labels: Mail, 312 Mails beantwortet, 94 warten auf Ihre Freigabe.
- **765:5807** (upload documents) → IONOS moment (floating pieces): three file pills Preisliste.pdf, FAQ.pdf, Produkte.pdf with the "Hochladen" button, the cursor and the ai-badge on the top pill; the moment: the cursor presses "Hochladen", the ai-badge lands on the top pill (AI); movement: act; words: "Preisliste.pdf / FAQ.pdf"; labels: Preisliste.pdf, FAQ.pdf, Produkte.pdf.
- **770:9378** (call summaries in E-Mail) → IONOS moment (moment in app): the "E-Mail" app window with three call rows, each ending in an inline AI thinking block, with the ai-tile "Anruf Zusammenfassung"; the moment: the first row's summary writes itself as the ai-tile enters (AI); movement: write; words: "<the first summary's words>"; labels: E-Mail, Anruf Zusammenfassung.
<!-- /codegen:omit -->
