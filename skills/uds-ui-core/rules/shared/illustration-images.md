---
images: true
---

# Illustration images: where each photo goes

Each `IMAGE <n>` line of the Brief is a photo the interface shows. Place every one, at least once, by the `staticFile(…)` name its line gives, in the slot its place names; never redraw or tint it.

- **Contained:** an `<Img>` that fills its slot with `objectFit: 'cover'`, at the slot's own radius, the slot clipping it (`overflow: 'hidden'`); never full-bleed, never the canvas or a backdrop, never larger than the product frame.
- **No words of yours on a photo:** only a template's hero sets its words over its photo, with its own scrim; any other text stays beside or under the image.
- **IONOS large, a named layout or card:** pass the file as the template's prop, which sizes and crops it. `frame-hero` → `<ShellPage photo={…}>` for the customer's site (its `<MobileSite photo={…}>` takes the same file) or the `Editor`'s `site={{ …, photo }}` for a website builder; `highlight` → `photo` on `<AiSuggestion>` or `<StatusCard>`, drawn above the card's words. A `frame-inline` image, or one whose slot the named layout or card lacks, takes the free slot (the hero first).
- **Any other frame** (STRATO large, a frame composed freely, a realistic interface): `frame-hero` → the hero or header image of the site or app in the frame's content area; `frame-inline` → the content tiles (products, a gallery, posts), one image each; `highlight` → a media block at the top of the highlight card, above its content.
- **Small canvas** (both sides ≤ 512 px): the one image is the layout's photo card, placed where `small-format.md`'s Hybrid section places a hybrid's photo.
- **IONOS:** on a large canvas the templates draw it; never a photo on the shell's rail or a window's header.
- **STRATO:** on a large canvas inside the web window's page, under its dark browser bar; never on the orange header or the logo tile.
