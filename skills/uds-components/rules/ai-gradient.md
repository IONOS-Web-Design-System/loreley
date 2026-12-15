# AI gradient: the team's decisions

The AI gradient's tokens, directions and techniques are in the core package's guidelines
(`node_modules/@ionos-web-design-system/core/guidelines/design-tokens/gradient-tokens.md`) and the
UDS docs MCP. This file holds the decisions agreed with the IONOS team on top of them. Where the
two disagree, these win.

## The AI icon is `sparkles`

An AI feature's icon is `sparkles` from the `system` group. `star` is not an AI icon.

```tsx
<div className="gradient-icon">
  <Icon icon={sparkles} size="large" title="AI feature" />
</div>
```

`Button` handles the icon gradient itself when `concept="ai"` is set, so a button's icon needs no
manual gradient.

## Gradient borders: RETIRED

**RETIRED — do not use.** Gradient borders are retired across IONOS. Use a solid token border
(`var(--border-base)`) or no border. The `::before` + `mask-composite: exclude` technique in the
gradient guidelines was used by the secondary AI button (`uds-btn-ai-secondary` in
`Button.style.css`); that styling is retired and no longer uses a gradient border.

## Animating the gradient: live components only

UDS registers the gradient's properties as animatable (`@property` in `Button.style.css`), and
live, interactive web components may animate them. In GENERATED illustrations and assets
(Remotion compositions), the AI gradient is a STATIC diagonal (45°): never animate or interpolate
its angle. Animate the AI *moment* with glow, bloom or opacity instead.
