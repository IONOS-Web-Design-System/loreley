---
small: false
---
# Floating Highlight Element — Always Outside the Frame, Anchored Bottom-Left

The feature highlight is **one contextual highlight element** — not necessarily a full
pill card. Pick whichever form best fits the moment: a **prompt bar**, a **stat callout**, a
**suggestion chip**, or a **generating indicator**. With a `movement:` it is the movement's moving
part (`Large moment (floating)`) or carries the start or the verdict the frame does not already show
(`frame`), never a copy of a frame row; what moves, its real
`words:` and the canvas guardrails: `shared/movements.md`. Whatever form it takes, it is a **sibling
of the product frame at the `AbsoluteFill` root**, never a child. This is a hard rule — the
frame has `overflow: 'hidden'` so children cannot escape it.

**Default placement — bottom-left, intersecting the frame edge, popping OUTSIDE to the left.**
Anchor the element so it straddles the frame's bottom-left corner: part of it overlaps the
frame, part of it pops outside to the left (and slightly below the bottom edge). This is the
default for every pattern in this file unless a specific pattern overrides it (a movement: the anchor its
large recipe names in `shared/movements.md`). **Never place
the highlight element on top of the frame's center** — center placement covers the product UI
that's supposed to stay legible, and it reads as an accidental overlay rather than an
intentional highlight.

**Shape spec — pill/card variant (confirmed from Figma node 64:320):**
This is one valid form. Other contextual forms (prompt bar, stat callout, suggestion chip,
generating indicator) follow the same chrome rules below (see "Panel chrome rules") but can be
smaller, less padded, or shaped differently — e.g. a slim rounded rectangle for a prompt bar,
a compact rounded-square for a stat callout, a `KitButton variant="secondary"` for a suggestion
chip, a `KitSkeleton` for a generating indicator. They do not need the full `borderRadius: 40`
pill treatment. The controls inside are kit components; the wrapper is only a positioned panel.
```tsx
// Floating highlight element — pill-shaped card variant, NO border, plain neutral drop shadow
// (no AI glow — the AI glow is on the CTA button only). For the animated
// entrance (spring fly-in) see the "highlight must" motion notes below.
<div style={{
  position: 'absolute',
  borderRadius: 40,                          // large pill — NOT 16
  background: 'var(--surface-subtle, #FFFFFF)',  /* opaque surface token with hex fallback; the 0.88 + backdrop-blur glass is ONLY for the AI generation area */
  padding: '28px 24px 20px',
  boxShadow: '0 16px 48px rgba(0,0,0,0.35)', // plain neutral drop shadow — no AI glow on the card
  zIndex: 100,
  // position: sibling of the frame, anchored bottom-left, overlapping its left/bottom edge and popping outside to the left
}}>
  {/* a drawn prompt field or KitText (generated content) + KitButton concept="ai" (the CTA) */}
</div>
```

**The highlight must:**
- Enter via animation (fly-in from outside the frame's left edge with spring overshoot)
- Scale ~1.02 at peak to draw the eye
- Pop slightly outside the video canvas edge to the left if needed — the `AbsoluteFill` clips it and that's intentional

**Secondary floating elements (nice-to-have):**
- Tool palettes, stat callouts, `KitPill` notification chips — also outside the frame
- Less prominent: smaller, lower opacity, shorter animation
- Stagger their arrival after the main highlight: +10–15 frames delay
- Never let a secondary element drift on top of the frame's center either — the same
  bottom-left-default / not-on-center rule applies

```tsx
<AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
  {/* 1 — product frame */}
  <div style={{ width: 1040, height: 620, overflow: 'hidden', borderRadius: 12, position: 'relative' }}>
    {/* product UI — catalog image + hero heading + sidebar + BarGroups */}
  </div>
  {/* 2 — floating highlight element (sibling, NOT child) — default anchor: bottom-left, intersecting the frame edge, popping outside to the left. NOT on top of the frame's center. */}
  <div style={{ position: 'absolute', left: 80, bottom: 100, zIndex: 100,
                borderRadius: 40,
                background: 'var(--surface-subtle, #FFFFFF)',
                boxShadow: '0 16px 48px rgba(0,0,0,0.35)',
                transform: `translateX(${highlightX}px) scale(${highlightScale})` }}>
    {/* contents: a drawn prompt field + KitButton concept="ai" — or a prompt bar / stat callout / suggestion chip / generating indicator */}
  </div>
  {/* 3 — optional secondary element (tool palette, KitPill chip) */}
  <div style={{ position: 'absolute', bottom: 40, left: 220, zIndex: 90, opacity: 0.7 }}>
    {/* smaller, less prominent */}
  </div>
</AbsoluteFill>
```

**Motion — vivid, spring-like:**
- Fly in from the frame's left edge with overshoot + scale ~0.85→1 (bold travel: 60–120px)
- Add parallax: pop-out travels more than the frame

**Pacing — short compositions (~90 frames / 3s):**
- Pick ONE hero beat; give it a ≥20-frame eased entrance then HOLD
- Don't cram 4–5 micro-beats — it reads too fast
- Prefer soft springs (`damping: 18–22`) over snappy ones (`damping: 10–12`)

## Panel chrome rules (applies to ALL patterns in this file)

These rules govern the visual treatment of ALL floating cards, prompt bubbles, mini-toolbars,
and highlight elements in every pattern above. This file is the single canonical source for
this chrome — brand-specific animation and hybrid-image rules point back here rather than
restating it, so pure-illustration jobs always have it too.

**Contents.** Prompt = a drawn field + AI `KitButton`, copy = `KitText`; a floating AI prompt window = `PromptWindow` (root child).

**KitCard exception.** If the surface is a `KitCard`, the wrapper carries only position, the
neutral shadow and `borderRadius: 'var(--protected-container-rounded)'` (not 40), no
background; KitCard's own surface and 1px border are accepted. The HARD RULE, "borderless" and
"the element IS the surface" below apply to **hand-built panels only**.

**No AI glow on panel/card chrome.** The only AI glow in any composition is on the CTA
button (or equivalent primary action) inside the highlight element — `KitButton`'s `glow` prop.
Never hand-build an AI gradient fill or tinted glow on a button. The outer chrome (`boxShadow` on
any card wrapper — pill, prompt bar, stat callout, suggestion chip, generating indicator,
whatever the `borderRadius: 40` pill variant or another contextual form uses) is
always a **plain neutral drop shadow** (`0 16px 48px rgba(0,0,0,0.35)`). Never a colored,
gradient, or AI-tinted outer shadow on the wrapper.

**No dashed borders on panels.** Dashed borders (`border: 2px dashed ...`) are reserved
exclusively for the **selection marquee** inside the product frame's client-app zone —
the design-tool affordance that marks the content being acted on. Panel chrome, prompt
bubbles, mini-toolbars, stat chips, and the Floating Highlight element's wrapper are always
borderless (hand-built panels; see the KitCard exception). This style was retired.

**Surface vs. glass — HARD RULE (hand-built panels).** A hand-built highlight element's background is the **opaque
surface token with a hex fallback** (`var(--surface-subtle, #FFFFFF)`) — the element is
solid, not glass; there is no
`backdropFilter` on the element itself. The translucent glass + `backdropFilter` treatment
belongs to a separate composition element (the AI generation area used in
text/image-generation moments), never to this highlight element.

**Exception — the shipped, designed prompt window.** `PromptWindow.tsx`
(`product-pop-out`'s `prompt-simple` / `prompt-full` variants, imported rather than hand-built)
is the one exception: IONOS's is a solid white pill with an AI glow, STRATO's stays glass (`backdropFilter: blur(...)`); values in `ionos/product-pop-out/prompt-window.md`. It names one shipped component, not a category. Every hand-built Floating Highlight
element in this file, however AI-flavored its content, stays opaque per the HARD RULE above.

**Never nest a generation-area container inside this element.** Nesting a glass generation-area
container (its own background + blur) inside the Floating Highlight element produces a white
box-in-box with a double shadow. A hand-built element IS the surface — place its header,
text/content, and CTA (or equivalent) directly as children, with no inner background container.
