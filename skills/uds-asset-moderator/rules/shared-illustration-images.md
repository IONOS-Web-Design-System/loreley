# Illustration images

For IONOS and STRATO only; other brands write no field. In mode `illustration` a plan may list the photos the interface shows:

`"illustrationImages": [{ "place": "frame-hero" | "frame-inline" | "highlight", "aspect": "16:9" | "4:3" | "1:1" | "3:4", "source": "catalog:<slug>" | "generate", "shows": "…", "people": true | false }]`

**Only where the real UI shows an image:** a site's or shop's hero, product tiles, a gallery, a profile or avatar, an article thumbnail, an image the AI made or edited when that is the feature. **None** for UI that shows no image (settings, mail text, code, a dashboard of numbers), for decoration, as a background or as the canvas. Most briefs need 0 or 1.

- **Caps:** at most 3; at most 1 on a small canvas.
- **`source`:** catalog first: an offered `[photo]` that fits, as `catalog:<slug>`; else `"generate"`. A `[website]` is never an entry; it stays in `assets`.
- **`shows`:** a photographic brief of at most 300 characters (subject, setting, light). No text, logos or claims in an image.
- **`people`:** `true` only when a person is in the photo (a hand or any part counts), else `false`; a person follows the showroom persona when the brand has one.
- **`aspect`:** 16:9 for a hero or a card's image, 4:3 or 1:1 for a tile, 3:4 for a portrait.
- **`place`, IONOS large with a named layout:** one `"frame-hero"` for the customer's site (`layout: ShellPage`; its `MobileSite` shows the same photo) or a website builder (`layout: Editor`), and one `"highlight"` on `highlight: AiSuggestion` (what the AI made or edited is the result) or `highlight: StatusCard` (a booked person, product or property). The other layouts show no photo: no `"frame-inline"`.
- **`place`, any other large frame** (STRATO, an IONOS frame without a layout, high fidelity): `"frame-hero"` the site's or app's hero, `"frame-inline"` its content tiles (products, a gallery, posts), `"highlight"` the highlight card's image.
- **Small:** On a small canvas (both sides ≤ 512 px) the one image goes only in a piece with an image slot: on IONOS, the focused `AiThinkingCard` of a key moment whose result is an image (its `children`: the photo, contained in the card); STRATO's highlight-moment pieces have none. Never the central object, never a hybrid photo's place; a layout with no such slot gets no image. Its place is `"highlight"`.

A photo inside an illustration is this field in mode `illustration`, never mode `hybrid` with `embedStyle: "inline-asset"`.
