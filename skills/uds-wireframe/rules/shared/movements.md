---
styles: [plain]
stage: false
---

# Movements — the one thing each illustration shows happening

<!-- omit: planner -->
Every low-fidelity illustration, every brand, small and large: ONE movement from the table below,
taken from what the copy says the product does. The brief names it, `movement: <id>`, with its real
words, `words: "…"`. This rule decides what moves, from what to what, and which words are real.
The class rules keep the look, the layout family and its routing, the pieces, the marker, the cursor
(one per interaction) and the label rules; their per-canvas positions and proportions are defaults
the movement may override. Beats and timing: the class motion rule; what happens in its moment: the
movement.
<!-- /omit -->

<!-- omit: with-movement -->
## Precedence

How the planner picks the movement (and codegen, when the brief names none):

1. What the product (or its AI) does wins.
2. A user action the copy names only to trigger that ("Suchen Sie …", "auf Knopfdruck", "Sie bestätigen mit einem Klick") becomes the movement's start state (the typed query, the click that starts the draft), never the movement.
3. `act` only when operating the control is itself the feature (a toggle, picking a plan, choosing an option).
4. A pure claim gets the movement its claim implies ("Kontakte überall – Überblick nirgends" → `gather`), never a fixed default.
<!-- /omit -->

<!-- omit: planner -->
The class rules' interaction tables still draw a start state or an `act` moment; their cue words no
longer pick the movement.
<!-- /omit -->

## Movements

| Movement | Copy cue (what the product does) | Start → end | Real words (`words:`, in this order) |
|---|---|---|---|
| `answer` | answers a question, chats | a question appears → the reply streams in | the question, then the reply |
| `find` | searches, filters | a query types in → the list narrows to the matches | the query, then 2–3 matches |
| `write` | drafts, writes, texts | an empty body → the draft writes itself | one element: the draft's first line |
| `set-up` | configures itself, onboards, "in N steps" | the input the copy names (a URL, a domain, a name) types into a field above a short checklist; none named: the checklist alone → the checklist ticks itself, ends on the copy's done word, in its language | the input's value first (≤ ~28 characters) when the copy names one (then 2 steps), else 2–3 steps; then the done word last (one check row per step; the input is its field, the done word the pill, never a row) |
| `spot` | detects, flags, recognises | a list → one row lifts out with its reason | the row, then its reason |
| `suggest` | proposes the next step | the context → a next-step card slides in with its action | the step; its action label only from `labels:` (none: the step card alone, no button) |
| `connect` | integrates, syncs, links | two services → joined, data flows across | the two names (logos when listed) |
| `gather` | consolidates, gives one overview | scattered items → come together in one place | the overview's title first, then two items |
| `build` | generates a site, page or result from a choice or prompt | a choice or prompt → the generated result | the prompt or choice, then the result's name |
| `protect` | blocks, verifies, double-checks | a change → stopped or confirmed, a shield settles | the change, then the verdict word |
| `grow` | faster, more, a figure | a number or bar → rises to the copy's figure | the figure and its unit |
| `act` | operating a control is the feature: press, toggle, select, drag | the class rule's interaction | the control's label (from `labels:`); its options |

## AI is a property, not a movement

- An AI feature shows the brand's AI styling on the moving part (an AI `find`: on the narrowing list; IONOS: still exactly one AI marker); a non-AI feature never does.
- Thinking lines survive only as one way to start `write` or `answer`, never as the whole moment.

<!-- omit: planner -->
## Stills

The end state with a trace of the start:

| Movement | Still |
|---|---|
| `answer` | the reply in place under its question |
| `find` | the query in its field above the narrowed list |
| `write` | the draft, its first line real, the caret after its last bar |
| `set-up` | the input's value in its field above the list (when the copy names one), the list ticked, its last tick mid-way |
| `spot` | the row lifted with its reason, its gap in the list |
| `suggest` | the next-step card beside its context |
| `connect` | the two joined, a data dot on the link |
| `gather` | the items in the overview, the last one settling in |
| `build` | the result, the prompt or choice still beside it |
| `protect` | the verdict on the change, the shield settled |
| `grow` | the figure reached, a faint mark where the bar started |
| `act` | the control in its new state (the class rule's still) |

## Low-fidelity words

- The movement's `words` are real (each element ≤ ~6 words; at most ~4 text rows per card); everything else stays bars.
- `words:` lists its elements separated by ` / `: each element is its own text (a row, a field value, a pill, a title); the ` / ` is never drawn; each element appears once on the canvas, never clipped, ellipsized or covered — a floating card carries what the frame does not show.
- Control (button) labels stay verbatim copy words (`labels:`); `words:` is content and may carry plausible sample data. A control the copy names no verb for is no button.
- A status pill's label or a result card's title (IONOS: `StatusPill`, `ResultCard`) comes from `labels:` or `words:`, never invented in the composition.
- Sample names come only from `words:` (the planner picks them per request); never a name of your own.

## Canvas guardrails

- Large canvases: the moving part covers ≥ 40 % of the canvas width on wide canvases, ≥ 45 % of the height on tall ones; text ≥ 14px at 1× render size; at most three surfaces (frame, card, floating piece). A square canvas counts as wide.
- Small canvases: one surface plus at most two floating pieces; text ≥ 11px at 1×. The ai-badge and the cursor are not pieces.
<!-- /omit -->

<!-- omit: planner -->
## Recipes

Per class; a cell's first family is the default when the copy gives no routing cue (IONOS large, none
named: floating elements).

| Movement | IONOS small | IONOS large | Other brands, small | Other brands, large |
|---|---|---|---|---|
| *every movement* | the `./uds/ionos/` pieces | the `./uds/ionos/` pieces; on floating elements `movement=` places the slots and the cell says what each holds | the `Kit*` kit and drawn shapes: `small-format.md`'s types, morph moves and state layouts | the `Kit*` kit and drawn shapes in the demonstration frame and floating highlight, `motion-choreography.md` §4's patterns; the cell opens with the sentence's family and the floating card's anchor |
| `answer` | key moment: a `ChatBubble` pair in the focused card (in an app the copy names: moment in app) | a chat in the `FocusCard`: the `ChatBubble` question, then the reply; the context: the channel it arrives on | story, **unfold**: the question bubble → the reply card | floating, card on the frame's right edge: the question, then the reply types in |
| `find` | key moment: a `TextField search` with the query over two `ListRows` cross-faded — all rows, then only the matches — once the query is typed | no context: `TextField search` types the query; two `ListRows` below cross-fade — all rows, then only the matches | a field pill with the query over 3–4 rows; the rest fade, the matches stay | frame, the card is the search field on the frame's top edge: it types the query; the frame's rows narrow to the matches |
| `write` | key moment: the first line types in, then `AiTextLines` (AI) or bars grow | the `FocusCard`: the first line types, then `AiTextLines`; it may start from `InlineAiThinking`; the context: what it answers | story, **unfold**: a disc → the draft card, its first line typing | frame, card bottom-left: the start (a `KitButton` or STRATO's `PromptWindow`); the frame's editor types the draft |
| `set-up` | key moment: in the focused card, a named input's value types into a `TextField`, then `CheckRows` tick themselves under it, top to bottom; the done word as `StatusPill` | no context: in the `FocusCard`, a named input's value types into a `TextField`, then `CheckRows` (2–3) tick themselves under it, no cursor; the done word as `StatusPill`; with an input no result card | state, **station**: the step rows' checks appear in turn, then the done word | floating, card at the frame's top-right corner: `KitCheckbox` rows flip in turn (state flip), `KitProgress` fills, the done word as `KitPill` |
| `spot` | key moment: rows in the context card; one lifts into the focused card, its reason a `StatusPill` | `ListRows` in the context card (the list); one row lifts into the `FocusCard` over its edge, its reason a `StatusPill` | the central card's rows; one lifts out as the highlight with its reason pill | floating, card on the frame's right edge at the row's height: the row lifts into it with its reason `KitPill` (highlight pop) |
| `suggest` | key moment: the context card; the focused card slides in with the step and its `IllustrationButton` (a copy verb only) | the context card (the current item); the `FocusCard` slides in with the step and its `IllustrationButton` (a copy verb only) | story, **launch**: from the context card, the step card with its kit button (a copy verb only) | floating, card sliding in at the frame's right edge, lower half: the step and a `KitButton` (a copy verb only) |
| `connect` | icon story: the hub and two service discs; the connectors draw, a dot runs across | floating elements: one service in the context card, the other in the `FocusCard` beside it; a dot runs from the context into the card | two logo discs; a dashed connector draws, a dot flows across | floating, two cards on the frame's opposite edges with the logos; a connector carries a dot across (flow) |
| `gather` | floating pieces: two item pills converge onto one overview card | floating elements, no context card: two item cards (`place.pieces`, left of the card) converge into the `FocusCard`'s rows | two satellites **settle in** to the central card | floating, two cards from the frame's opposite edges converge into the frame's overview |
| `build` | key moment: the request or a picked chip → the result fills the focused card | prompt; or a pick (`OptionChips`) → the result in the `BrowserWindow`'s site layout (floating elements: the pick in the context card above, the result in the `FocusCard`) | story, **unfold**: the prompt pill or picked chip → the result card | frame, card on the frame's bottom edge, centred: the drawn prompt (STRATO: `PromptWindow`) types the request; the frame builds the result |
| `protect` | key moment: the change in the focused card, then the verdict `StatusPill` with a shield `icon` settles; a claim with parts: icon story | the change's source in the context card behind; the change in the `FocusCard`, then the verdict `StatusPill size="l"` with a shield `icon` settles | state, **badge** on the changed item; nothing named: **centre** | frame, card at the frame's top-left corner: the change in the frame; the verdict `KitPill` flips (state flip), a shield `KitIcon` settles |
| `grow` | key moment: the figure counts up beside a growing bar | no context: the figure counts up in the `FocusCard` beside a growing bar or `KitProgress` | the central stat card: the figure counts up, its bar grows | floating, card on the frame's left edge: count-up to the figure; a bar's width grows |
| `act` | key moment (interaction) | `large-format.md` §3's interaction table | interaction: drag and drop, or press → state morph | frame, card bottom-left: the control's new state; cursor click, state flip |
<!-- /omit -->
