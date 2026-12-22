---
images: true
---

# Illustration images: where each photo goes

Each `IMAGE <n>` line of the Brief is a photo the interface shows. Place every one, at least once, by the `staticFile(…)` name its line gives, in the slot its place names; never redraw or tint it.

- **Contained:** an `<Img>` that fills its slot with `objectFit: 'cover'`, at the slot's own radius, the slot clipping it (`overflow: 'hidden'`); never full-bleed, never the canvas or a backdrop, never larger than the product frame.
- **No words of yours on a photo:** only a template's hero sets its words over its photo, with its own scrim; any other text stays beside or under the image.
- **IONOS large, a named layout or card:** pass the file as the template's prop, which sizes and crops it. `frame-hero` → `<ShellPage photo={…}>` for the customer's site (its `<MobileSite photo={…}>` takes the same file) or the `Editor`'s `site={{ …, photo }}` for a website builder; `highlight` → `photo` on `<AiSuggestion>` or `<StatusCard>`, drawn above the card's words. A `frame-inline` image, or one whose slot the named layout or card lacks, takes the free slot (the hero first). A catalog `[website]` file (a site screenshot) never goes into `ShellPage`'s or `MobileSite`'s `photo`.
- **Any other large frame** (STRATO, an IONOS frame composed freely, a realistic interface): `frame-hero` → the hero or header image of the site or app in the frame's content area; `frame-inline` → the content tiles (products, a gallery, posts), one image each; `highlight` → a media block at the top of the highlight card, above its content.
- **Small:** On a small canvas (both sides ≤ 512 px) the one image goes only in a piece with an image slot: on IONOS, the focused `AiThinkingCard` of a key moment whose result is an image (its `children`: the photo, contained in the card); STRATO's highlight-moment pieces have none. Never the central object, never a hybrid photo's place; a layout with no such slot gets no image.
- **IONOS** (large, any frame or fidelity): a template that takes the photo draws it; else it sits in the frame's content area, never on the shell's rail, a window's header bar or the canvas.
- **STRATO** (large): inside the site's or app's content, under the web window's dark browser bar or beside an app frame's accent header or sidebar logo tile, never on them or the canvas.
