---
small: false
styles: [opaque-embed]
stage: false
requires: [templates]
replaces: [uds-ui-core/rules/ionos/product-frame-color.md, uds-ui-core/rules/shared/frame-anatomy.md, uds-ui-core/rules/shared/wide-format.md, uds-wireframe/rules/shared/constrained-viewport.md, uds-wireframe/rules/shared/demonstration-frame.md, uds-wireframe/rules/ionos/feature-pop-out.md, uds-ui-core/rules/ionos/image-backdrop.md]
---

# IONOS large hybrid (a photo with UI)

On `background-*` and `floating-card` the photo is the one frame (the canvas or its style's card) and the UI floats over it: no product window, shell or skeleton page.

On `interface-asset` and `inline-asset` the one frame is the interface their embed rule describes, the photo in its slot.

The photo is the offered file by its literal name, `<Img src={staticFile('<slug>.png')} style={{ objectFit: 'cover' }} />` with the asset list's slug, never a name built from `imageSlug` or a variable; on `background-full` it fills the whole canvas, else the card or slot its style gives it.

Each hand-built fragment follows `floating-card.md`'s panel chrome, its skeleton `placeholder-bars.md`. AI icons: `filled-sparkles` (general), `filled-generative-write` (text), `filled-generative-wand` (images), `filled-chat-ai` (chat), `filled-envelope-ai` (mail), `filled-ai-phone` (calls); never `star`.
