import { vi } from 'vitest';
import * as React from 'react';

/**
 * The template tests call pieces as plain functions (`BrowserWindow({ … })`) and read the returned element tree. A hook
 * needs a React render, and the windows read MomentLayout's inset with one (T12 F7, `ionos/windowInset.ts`). Outside a
 * render (no hooks dispatcher) this shim answers the context's default, 0, which is exactly what every caller outside
 * MomentLayout gets in a real render; inside one (renderToStaticMarkup, MomentLayout's own tests) the real hook runs.
 */
const internals = (React as unknown as Record<string, { H?: unknown } | undefined>)
  .__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
vi.mock('./product-pop-out/ionos/windowInset', async (importOriginal) => {
  const real = await importOriginal<typeof import('./product-pop-out/ionos/windowInset')>();
  return { ...real, useWindowInset: () => (internals?.H ? real.useWindowInset() : 0),
    useBleedInset: () => (internals?.H ? real.useBleedInset() : 0),
    // Task 9j fix: FocusCard's limit and the windows' neutral placeholders (MomentLayout's contexts), default outside
    useFocusLimit: () => (internals?.H ? real.useFocusLimit() : undefined),
    useMomentNeutral: () => (internals?.H ? real.useMomentNeutral() : false),
    // Task 12: the context row's motion (MomentLayout's floating context slot), none outside
    useMomentRowMotion: () => (internals?.H ? real.useMomentRowMotion() : undefined),
    // Task 14: the head row's card width (FocusCard's), none outside
    useFocusInner: () => (internals?.H ? real.useFocusInner() : undefined) };
});
