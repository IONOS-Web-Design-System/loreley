---
styles: [plain]
stage: false
---

# Movements — the one thing each illustration shows happening

Every low-fidelity illustration, every brand, small and large: ONE movement from the table below,
taken from what the copy says the product does. The brief names it, `movement: <id>`, with its real
words, `words: "…"`. This rule decides what moves, from what to what, and which words are real.
The class rules keep the look, the layout family and its routing, the pieces, the marker, the cursor
(one per interaction) and the label rules; their per-canvas positions and proportions are defaults
the movement may override. Beats and timing: the class motion rule; what happens in its moment: the
movement.

## Precedence

How the planner picks the movement (and codegen, when the brief names none):

1. What the product (or its AI) does wins.
2. A user action the copy names only to trigger that ("Suchen Sie …", "auf Knopfdruck", "Sie bestätigen mit einem Klick") becomes the movement's start state (the typed query, the click that starts the draft), never the movement.
3. `act` only when operating the control is itself the feature (a toggle, picking a plan, choosing an option).
4. A pure claim gets the movement its claim implies ("Kontakte überall – Überblick nirgends" → `gather`), never a fixed default.

The class rules' interaction tables still draw a start state or an `act` moment; their cue words no
longer pick the movement.

## Movements

| Movement | Copy cue (what the product does) | Start → end | Real words | Still |
|---|---|---|---|---|
| `answer` | answers a question, chats | a question appears → the reply streams in | the question; the reply | the reply in place under its question |
| `find` | searches, filters | a query types in → the list narrows to the matches | the query; 2–3 matches | the query in its field above the narrowed list |
| `write` | drafts, writes, texts | an empty body → the draft writes itself | the draft's first words | the draft, its first line real, the caret after its last bar |
| `set-up` | configures itself, onboards, "in N steps" | a short checklist → ticks itself, ends on the copy's done word, in its language | 2–3 steps; the done word | the list ticked, its last tick mid-way |
| `spot` | detects, flags, recognises | a list → one row lifts out with its reason | the row; its reason | the row lifted with its reason, its gap in the list |
| `suggest` | proposes the next step | the context → a next-step card slides in with its action | the step; its action label (from `labels:`) | the next-step card beside its context |
| `connect` | integrates, syncs, links | two services → joined, data flows across | the two names (logos when listed) | the two joined, a data dot on the link |
| `gather` | consolidates, gives one overview | scattered items → come together in one place | two items; the overview's title | the items in the overview, the last one settling in |
| `build` | generates a site, page or result from a choice or prompt | a choice or prompt → the generated result | the prompt or choice; the result's name | the result, the prompt or choice still beside it |
| `protect` | blocks, verifies, double-checks | a change → stopped or confirmed, a shield settles | the change; the verdict word | the verdict on the change, the shield settled |
| `grow` | faster, more, a figure | a number or bar → rises to the copy's figure | the figure and its unit | the figure reached, a faint mark where the bar started |
| `act` | operating a control is the feature: press, toggle, select, drag | the class rule's interaction | the control's label (from `labels:`); its options | the control in its new state (the class rule's still) |

## AI is a property, not a movement

- An AI feature shows the brand's AI styling on the moving part (an AI `find`: on the narrowing list; IONOS: still exactly one AI marker); a non-AI feature never does.
- Thinking lines survive only as one way to start `write` or `answer`, never as the whole moment.

## Stills

A still shows the end state with a trace of the start: the table's Still column.

## Low-fidelity words

- The movement's `words` are real (each element ≤ ~6 words; at most ~4 text rows per card); everything else stays bars.
- Control (button) labels stay verbatim copy words (`labels:`); `words:` is content and may carry plausible sample data.
- A status pill's label or a result card's title (IONOS: `StatusPill`, `ResultCard`) comes from `labels:` or `words:`, never invented in the composition.
- Sample names come only from `words:` (the planner picks them per request); never a name of your own.

## Canvas guardrails

- Large canvases: the moving part covers ≥ 40 % of the canvas width on wide canvases, ≥ 45 % of the height on tall ones; text ≥ 14px at 1× render size; at most three surfaces (frame, card, floating piece). A square canvas counts as wide.
- Small canvases: one surface plus at most two floating pieces; text ≥ 11px at 1×. The ai-badge and the cursor are not pieces.

## Siblings

Sibling tiles (same `Context:` line) share the look; each tile's movement, layout and words come from
its own copy.

## Recipes

IONOS columns: the `./uds/ionos/` pieces; a layout family named first is the default when the copy
gives no routing cue (large: else floating elements); no other brand uses an IONOS piece. Other
brands: the `Kit*` kit and drawn shapes; small canvases with `small-format.md`'s types, morph moves
and state layouts, large ones in the demonstration frame and floating highlight with
`motion-choreography.md` §4's patterns.

| Movement | IONOS small | IONOS large | Other brands, small | Other brands, large |
|---|---|---|---|---|
| `answer` | key moment: a `ChatBubble` pair in the focused card (in an app the copy names: moment in app) | a chat in the `FocusCard`: the `ChatBubble` question, then the reply | story, **unfold**: the question bubble → the reply card | the floating card: the question, then the reply types in |
| `find` | key moment: a `TextField search` with the query over rows that narrow to the matches | `TextField search` types the query; `ListRows` below narrow to the matches | a field pill with the query over 3–4 rows; the rest fade, the matches stay | a drawn search field types the query; the frame's rows narrow to the matches |
| `write` | key moment: the first line types in, then `AiTextLines` (AI) or bars grow | the `FocusCard`: the first line types, then `AiTextLines`; it may start from `InlineAiThinking` | story, **unfold**: a disc → the draft card, its first line typing | the frame's editor types the draft, started by a `KitButton` or STRATO's `PromptWindow` |
| `set-up` | key moment: `CheckRows` tick themselves, top to bottom; the done word as `StatusPill` | `CheckRows` (2–3) tick themselves, no cursor; the done word as `StatusPill` | state, **station**: the step rows' checks appear in turn, then the done word | `KitCheckbox` rows flip in turn (state flip), `KitProgress` fills, the done word as `KitPill` |
| `spot` | key moment: rows in the context card; one lifts into the focused card, its reason a `StatusPill` | `ListRows` in a `SubContentCard` or window; one row lifts into the `FocusCard`, its reason a `StatusPill` | the central card's rows; one lifts out as the highlight with its reason pill | the frame's rows; one lifts into the floating card with its reason `KitPill` (highlight pop) |
| `suggest` | key moment: the context card; the focused card slides in with the step and its `IllustrationButton` | the context card or window; the `FocusCard` slides in with the step and its `IllustrationButton` | story, **launch**: from the context card, the step card with its kit button | highlight pop: the floating card with the step and a `KitButton` |
| `connect` | icon story: the hub and two service discs; the connectors draw, a dot runs across | floating elements: two `SubContentCard`s with the service logos join, a dot runs between | two logo discs; a dashed connector draws, a dot flows across | two cards or frames with logos; a connector carries a dot across (flow) |
| `gather` | floating pieces: two item pills converge onto one overview card | floating elements, no context card: two small cards converge into the `FocusCard`'s rows | two satellites **settle in** to the central card | two floating cards converge into the frame's overview |
| `build` | key moment: the request or a picked chip → the result fills the focused card | prompt; or a pick (`OptionChips`) → the result in the `BrowserWindow`'s site layout | story, **unfold**: the prompt pill or picked chip → the result card | the drawn prompt (STRATO: `PromptWindow`) types the request; the frame builds the result |
| `protect` | key moment: the change in the focused card, then the verdict `StatusPill` with a shield `icon` settles; a claim with parts: icon story | the change in the `FocusCard`, then the verdict `StatusPill size="l"` with a shield `icon` settles | state, **badge** on the changed item; nothing named: **centre** | the change in the frame; the verdict `KitPill` flips (state flip), a shield `KitIcon` settles |
| `grow` | key moment: the figure counts up beside a growing bar | the figure counts up in the `FocusCard` beside a growing bar or `KitProgress` | the central stat card: the figure counts up, its bar grows | count-up to the figure; a bar's width grows |
| `act` | key moment (interaction) | `large-format.md` §3's interaction table | interaction: drag and drop, or press → state morph | cursor click, state flip |
