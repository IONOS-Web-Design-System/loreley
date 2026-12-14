---
small: true
motion: [animation]
styles: [plain, opaque-embed]
---

# IONOS small-format motion — one moment, the movement's

## 1. When it applies

Animated IONOS canvases with both sides ≤ 512px, in place of `shared/small-format-motion.md`.
The picture is `small-format.md`: its layouts, pieces, 432 box and ×1.3 wrappers; the Hold is
its still. Curves, the cursor click (its ring: section 2) and export-safe properties:
`shared/motion-choreography.md`; its section 1 beats and `T` give way to section 5 below.
The AI CTA, PromptWindow and text-generation templates are for larger canvases, never here.

## 2. Principles (`shared/motion-choreography.md` sections 1–3, for small canvases)

- ONE moment, the movement's (section 5 below); only its non-text layers overshoot (the pop curve), with at most one soft press ring (opacity ≤ 0.55 → 0, white; #001B41 on a transparent or light canvas). Everything else enters once on the entrance curve, staggered 5–8 frames, drift ≤ 6 px; after the moment nothing pops, and nothing recoils.
- Text never moves: a text-bearing piece (card, pill, button, ai-tile, the hub's word) never overshoots; its entrance ends at exactly scale 1, then it holds still (only the button's `press` and the movement's own move, on the entrance curve, move it).
- Frame-driven only (`useCurrentFrame`, clamped `interpolate`, a snapped `spring`), no CSS animation or transition; never animate `boxShadow` or `filter`: the AI glow arrives with its piece's opacity.

## 3. Template motion props

| Prop | On | Driven by the frame |
|---|---|---|
| `press` 0..1 | `IllustrationButton` | 0 → 1 (3–4 frames) → 0 (6–8) on the cursor's press |
| `children` | `AiThinkingCard` | the movement's end swaps in (section 5 below) |
| `value`, `caret`; `checked` | `TextField`; `CheckRows` | the typed slice of the words; the ticks, in turn |
| `state` | `AiThinkingCard` | never: AI `"process"`, non-AI `"result"` for the whole clip; `"result"` drops the AI glow |

AiThinkingCard (process) and InlineAiThinking animate themselves: the lines write on, the block's fill and the card's glow (while it shows thinking lines, its own or `AiTextLines` among its children) breathe; pass nothing (`shimmer={0}` only to freeze).
Every other prop is fixed for the whole clip: the button keeps its verb (no spinner, no check).
Move, fade or pop a piece only through a wrapping `div` (for the button and the ai-tile, a `div`
inside the ×1.3 one, `transformOrigin: 'center'`), never through its props.

```tsx
// act in a key moment; the others: section 5
const T = { act: Math.round(D * 0.15), press: Math.round(D * 0.4), moment: Math.round(D * 0.45), hold: Math.round(D * 0.6) };
const travel = interpolate(frame, [T.press - 18, T.press], [0, 1], { easing: Easing.bezier(0.45, 0, 0.55, 1), ...clamp });
const press = interpolate(frame, [T.press, T.press + 3, T.press + 10], [0, 1, 0], clamp);
const pop = interpolate(frame, [T.moment, T.moment + 15], [0, 1], { easing: Easing.bezier(0.34, 1.56, 0.64, 1), ...clamp });
```

## 4. The cursor (IONOS keeps it)

`cursor.png` at its listed size, ×1.3 from its tip (`transformOrigin: 'top left'`), on the box.
It enters ~60 px below-right of its press point, inside the 8% margin, fading in over
12–24 frames on the move curve, ending at `T.press`, and presses on the button's `press` frames:
its parent `scale(1.3 * p)`, p 1 → 0.92 → 1. It never leaves: its tip rests on that point, off the label.

## 5. Beats per movement

Shares of the duration `D`; each beat's start is a constant in `T`. The family enters, then its
moment plays, 40–60%; hold.
<!-- omit: hybrid -->
The moment is the movement's (`shared/movements.md`: start → end, its IONOS small recipe). One
started by a press: the cursor's press first (section 4, `T.press` 40%), then its moment 45–60%. In
icon story a movement adds no piece: its beats (`connect`: its dot).
<!-- /omit -->

| Family | Entrances |
|---|---|
| **Key moment** (765:5805, 765:5806) | context, then focus 0–15%; the movement's start (a query, rows, an empty card, thinking lines) 15–40% |
| **Floating pieces** (765:5807) | pills fade in top first 0–30%, the button with the last |
| **Moment in app** (770:9378) | the window 0–10%, its rows staggered to 25% (AI work: `InlineAiThinking` writes on from 25%); the movement plays in the window; the ai-tile enters with it: scale 0.85 → 1 with opacity, no overshoot (it carries text) |
| **Icon story** (765:5803) | a hybrid's photo card 0–15%; the hub pops 15–25% (its claim mark, a sibling layer above it, fades in once landed; AI: ai-badge 25–30%); connectors draw 30–50%; discs fade in staggered 35–60% |

| Movement | The moment |
|---|---|
| `act` | the cursor's travel ends at `T.press` 40% (floating pieces: 45%), presses 5% of `D`; the FIRST result pops where it lands (an appointment in the calendar card; floating pieces: the ai-badge on the top pill), further ones fade in 5–8 frames apart, no pop |
| `find`, `write`, `build` | the query, the first line or the request types in (~2 frames a character); `find`: the other rows fade, the matches close up; `write`: then `AiTextLines` (AI) or bars grow in one after another (width-grown `div`s, overflow hidden); `build`: the result fills the card |
| `answer` | the chat (below) |
| `set-up` | a named input's value types into its `TextField` first (~2 frames a character); then `CheckRows` tick top to bottom, 5–8 frames apart; the done word's `StatusPill` lands last |
| `spot`, `suggest`, `gather` | one row lifts into the focused card, the focused card slides in, or the pills slide onto the overview card, 5–8 frames apart; its reason pill or button lands with it |
| `connect` | icon story: its beats, then a dot runs along one connector, 50–60%; key moment: the joined service's data lands in the context card, the first item popping (an appointment in the calendar card), the rest fading in 5–8 frames apart |
| `grow`, `protect` | the figure counts up beside its growing bar; the verdict `StatusPill` with a shield `icon` lands (icon story: no pill) |

- A thinking start keeps one `children` stack, its height reserved by a grid cell holding both
  layers: `AiTextLines` (`./uds/ionos/parts`, `width` = card width − 40, no `shimmer`: it writes on
  too) and the draft (a hybrid: the result), cross-faded by opacity on their parent `div`s.
<!-- omit: with-movement -->
- A hybrid (no `movement:`) keeps the board beats, nothing typed. Interaction: the press at
  `T.press` 40% (floating pieces: 45%), its FIRST result popping. Result (765:5806): context, then the card 0–15%; its lines write on 15–45%; the result 45–60%:
  the thinking lines fade out (≤ 6 frames) as the result's lines grow in one after another (each
  bar in a `div` whose `width` grows, overflow hidden; entrance curve). Floating pieces: the press,
  ai-badge 50–60%. Moment in app: `InlineAiThinking` writes on and breathes 25–45%; ai-tile
  45–60%. Icon story: its row.
<!-- /omit -->
- A chat: the AI `ChatBubble` thinks (dots) and streams its reply 45–60% by itself, entering with
  its row (moment in app: `start={0.25}`); no thinking lines or cross-fade.
- The ai-badge (the Brand element if listed, else `small-format.md`'s disc) lands in its layout's
  moment (pop curve, scale 0 → 1), always the same way: a 0×0 `div` (`position: 'absolute'`) at
  the corner point (card's top-right, top pill's top-right, hub's upper-right rim) with
  `transform: scale(pop)` holds `<BadgeSlot src={staticFile('ai-badge-m-aus.png')} size={40} />`
  (`./uds/ionos/parts`; any wrapper). On a card: no `badgeSrc`; the `div` follows the
  card's relative wrapper at `top: 0, right: 0`. The Hold is the still.
- A connector is a `div` from the hub's centre, rotated to its disc (`transformOrigin:
  '0 50%'`), behind the hub; its `width` grows 0 → its length on the move curve, and its disc
  fades in as it arrives.
- An AI button (`concept="ai"`, when the sentence makes it the moment) takes the same press (no
  ai-badge then); it has no pulse or loading state.
- Non-AI: the same beats without a marker.
- Hold: from 60% to the end, ≥ 1 s, all still (no breath). When 40% of `D` is under 1 s,
  compress the beats into `D − 1 s`.
- A hybrid's photo card settles first (0–15%), then holds still (no push-in).

## 6. Anti-patterns

- `KitButton` (also `concept="ai"`), extra sparkle icons, a `PromptWindow`, typing (but the movement's words and the AI `ChatBubble`'s own), a loading flow.
- A second moment: a pop, ring, glow or marker after the moment; a background device.
