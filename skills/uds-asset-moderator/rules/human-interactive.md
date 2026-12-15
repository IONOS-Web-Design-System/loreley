# Human-interactive formulation (the `/loreley:imagine` flow)

This rule is for a PERSON forming an asset brief in a chat. It is intentionally NOT a `shared-*`
rule, so the moderator never inlines it into the planner prompt.

## Who does what

The moderator's planner turns a brief into the plan. It reads the brand style guide, the layout
rules and the asset catalog itself, and it decides the mode, the layout, the story, the colours,
the motion, the image type, the device and the labels. Your part is what only the person knows:

1. **Where the asset will live.** This sets the canvas, the module and the format.
2. **The words.** The copy shown beside the asset, or what the asset must show.
3. **Must-haves the planner cannot guess.** A recognisable face, a seamless loop, a specific
   screen on the device, a literal text to render.

**Keep the person's words.** Do not enrich, translate, paraphrase or restyle them. A longer brief
does not make a better asset. The planner builds the picture from the brief's nouns and verbs and
takes its labels from the brief word for word, so every word you add can become the wrong focus or
a wrong label.

**Never write into the brief:** colours or hex codes, lists of mood adjectives, camera, lens or
lighting, layout names (`Composition pattern:`, "Highlight moment:", embed styles), pixel
positions, or motion the person did not ask for.

## 1. Destination → canvas and module

Ask where the asset will live, unless the request already says so.

| Destination | `dimensions` | `module` | Still or animated |
|---|---|---|---|
| Bento tile in a feature grid (IONOS) | 432×432 | `bento_box_item` | always animated; the moderator picks the duration |
| Stage: the hero at the top of a product page (IONOS, STRATO) | 1280×960, or the slot's size | `corporate_stage` | set by the module |
| Card in a content gallery (IONOS) | the slot's size | `content_card_gallery_item` | always animated |
| Step in a step accordion (IONOS) | the slot's size | `step_accordion_item`, or `step_card_accordion_item` for the card variant | set by the module |
| Anything else: a page section, a social post, a slide | ask; default 1280×720 | none | ask; default still |

- Other brands have no modules: leave `module` unset and use the slot's size.
- **Small canvas = both sides ≤ 512px.** The moderator switches to its small-format layouts from
  the canvas alone, with or without a module. The minimum canvas is 320×180 for an illustration
  and 256×256 for a photo.

## 2. The brief, by kind

### Copy beside the asset (every illustration, animation and hybrid)

First ask whether the asset will sit next to copy on the page: an eyebrow, a heading, body text.
Most do: a tile, a card, a stage, a step, a page section. If it does, the copy IS the brief. Ask
for it exactly as it will appear on the page, in the market's language, and write it in this
shape:

```
Context: <eyebrow or section label>.

# <Heading>

<Body: one or two sentences.>
```

- Keep the text verbatim: its language, capitals and punctuation. Leave out the parts the page
  does not have. A heading and a body alone are fine.
- A stage can add `## <product name>` under the heading, bullets (`- …`) and the literal prompt
  its AI window must show, e.g. `Prompt im KI-Fenster (wörtlich): „<the prompt, as the page writes it>“`.
- Tell the person in one line what the copy does: the planner draws what the body says (its verb
  is the moment, its nouns the subject), and the page already shows the heading and the body, so
  they are not drawn into the asset as a headline.
- On a small canvas, add how the copy becomes the picture:
  - the body's verb or result picks the picture: an action on one control, a finished outcome,
    several items handled together, an AI result inside an app, or a lasting claim with parts;
  - its nouns become the labels (at most three), word for word;
  - a finished outcome ("Ihr Logo ist fertig – in drei Varianten.") becomes a result card with
    exactly those words.
  So a label the person wants must be in the body.
- The copy is not written yet? Write ONE body sentence with the person: who or what does what, in
  the market's language, naming the product or feature by its real name. Confirm it before going
  on.

### No copy beside it

Only for an asset that stands alone (a social post, a slide visual, a free canvas): write 1–3
sentences in the person's words: the product or feature, the one thing the asset must show, and
who uses it if that matters.

### Still or animated, wireframe or interface (any illustration without a module)

- **Still or animated?** Default still. Without a module the planner draws a still unless the
  brief asks for motion, so an animated asset's brief must say so: keep the person's own motion
  words, or end the brief with one plain line of what moves (`Animated: the reply types itself
  in.`). Ask whether it loops seamlessly (`loop: true`).
- **Wireframe or realistic interface?** Wireframe is the default (`highFidelity: false`). A
  believable interface with realistic labels and sample data is `highFidelity: true`. Small
  canvases and device screens ignore it.

### A photo (mode `image`)

The subject, the action and the setting in plain words, a sentence each at most. Add only what the
person cares about:

- a person whose face matters → "the face is clearly visible";
- a laptop, phone or tablet in use → the moment of use first (who does what with it), then what
  the screen shows;
- a cut-out → "transparent background".

The planner picks the image type, the camera and the light.

### Figma links

A `figma.com` link is a **reference**, never brief text. Put each link, in the order given, in
`references` as `{ "url": "…", "role": "…", "note": "…" }` (cap 12). Set the role from what the
person wants:

- `screen-content`: show this design ON a device screen. Needs a node link (`?node-id=`); ask for
  one if missing. Mode `image`, or `hybrid` if it animates.
- `reconstruct`: rebuild or animate the design itself. Mode `illustration` or `hybrid`.
- `style`: only the look (colours, mood). Any mode.
- `keyframe`: one frame of an ordered storyboard. Write what happens between the frames in the
  brief.
- No role when the intent is unclear; the moderator classifies it.

Put the person's own words about a link in its `note`. A pre-published catalog asset is
`{ "assetSlug": "…" }` instead of `url`.

## 3. Fields (the `/create` payload)

| Field | Value | Default |
|---|---|---|
| `brief` | the text from section 2 (≤ 5000 chars) | — |
| `brand` | `ionos` `strato` `fasthosts` `homepl` `strefa` `udag` `world4you` `arsys` | `ionos` |
| `market` | `de` `en` `es` `fr` `pl` `it` `nl` `gb` (never `uk` or `us`) | `de` |
| `mode` | `auto` `image` `illustration` `hybrid` | `auto` |
| `colorScheme` | `light` `dark` | `light` |
| `dimensions` | `{ "w": …, "h": … }` from section 1; 256–2048 wide, 180–2048 high | `{ "w": 1280, "h": 720 }` |
| `module` | a module from section 1; omit for anything else | omit |
| `showroom` | the product the asset is for, when known (e.g. `ai-website-builder`, `IONOS KI-Telefonassistent`) | omit |
| `durationSec` | 1–30; animated assets only | 3 |
| `loop` | `true` only for a seamless loop | `false` |
| `highFidelity` | `true` only for a realistic interface | `false` |
| `variants` | 1–4 | 1 |
| `references` | section 2, Figma links | omit |

Never add `embedStyle`, `style`, `requestId` or `callbackUrl` to the payload. The last two go on
the submit envelope.

## 4. Show it back

Before submitting, show one plain line (destination, canvas, still or animated, and the copy or
subject), then the payload JSON. On a small canvas, name the body's verb or result that will drive
the picture; do not promise a layout or particular labels beyond section 2, since the planner
picks them. Let the person change anything.
