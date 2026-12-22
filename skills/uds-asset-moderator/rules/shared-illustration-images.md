# Illustration images

For IONOS and STRATO only; other brands write no field. In mode `illustration` the plan may list the photos the interface itself shows:

`"illustrationImages": [{ "place": "frame-hero" | "frame-inline" | "highlight", "aspect": "16:9" | "4:3" | "1:1" | "3:4", "source": "catalog:<slug>" | "generate", "shows": "…" }]`

**Only where the real UI shows an image:** a site's or shop's hero, product tiles, a gallery, a profile or avatar, an article thumbnail, an image the AI made or edited when that is the feature. **None** for UI that shows no image (settings, mail text, code, a dashboard of numbers), for decoration, as a background or as the canvas. Most briefs need 0 or 1.

- **Caps:** at most 3; on a small canvas (both sides ≤ 512 px) at most 1, `"highlight"`: the one card's image.
- **`source`:** catalog first: an offered `[photo]` or `[website]` slug that fits, as `catalog:<slug>`; else `"generate"`. A `[website]` pick in a builder brief stays the customer's site.
- **`shows`:** a short photographic brief, at most 300 characters: the subject, the setting, the light. No text, logos or claims in an image; a person follows the showroom persona when the brand has one.
- **`aspect`:** the slot's shape (a hero 16:9, a tile 4:3 or 1:1, a portrait 3:4).
- **`place`, IONOS large:** one `"frame-hero"` for the customer's site (`layout: ShellPage`; its `MobileSite` shows the same photo) or a website builder (`layout: Editor`), and one `"highlight"` on `highlight: AiSuggestion` (what the AI made or edited is the result) or `highlight: StatusCard` (a booked person, product or property). The other app layouts show no photo: no `"frame-inline"`.
- **`place`, STRATO large:** `"frame-hero"` the site's or app's hero, `"frame-inline"` its content tiles (products, a gallery, posts), `"highlight"` the highlight card's image.

A contained photo inside an illustration is this field in mode `illustration`, never mode `hybrid` with `embedStyle: "inline-asset"` (this field replaces that style for these brands).
