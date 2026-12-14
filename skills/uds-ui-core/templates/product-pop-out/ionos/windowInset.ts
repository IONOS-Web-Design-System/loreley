import { createContext, useContext } from 'react';

/**
 * The window body's content inset, board px (T12 fix wave F7, e2e 19 of 21 frame/prompt runs: the site's name, photo and
 * bars sat flush against the window's left edge). `MomentLayout` provides `MOMENT_WINDOW_INSET` to its context slot, so a
 * `BrowserWindow` or plain `AppWindow` there pads its body by itself (the approved mockups' ~12 px); everywhere else the
 * default, 0, leaves both windows' markup exactly as before (fixture `windows-pre-t12.json`). The body still clips at
 * the window's edge: content that runs out of the inset (bars past the bottom) is cut there, never drawn over it.
 */
export const MOMENT_WINDOW_INSET = 12;
export const WindowInset = createContext(0);
/** The inset the window this is called from sits in: `MomentLayout`'s context slot, else 0. */
export const useWindowInset = (): number => useContext(WindowInset);

/**
 * The padding a card or window body puts around its content, board px: `FocusCard` provides `FOCUS_PADDING`, a window
 * body the inset it applies (12 under MomentLayout, 0 elsewhere). `Bleed` reads it to run full-width content edge to edge.
 */
export const BleedInset = createContext(0);
/** The padding of the card or window this is called from (see `BleedInset`). */
export const useBleedInset = (): number => useContext(BleedInset);

/**
 * Task 9j fix (controller ruling on concern 4): the most a `FocusCard` may grow, board px. `MomentLayout` provides its
 * focus band's height around the focus slot, so a card drawn with `height={b.h}` (the slot's) grows past it within the
 * canvas; everywhere else `undefined`, and `height` is the card's maximum exactly as before.
 */
export const FocusLimit = createContext<number | undefined>(undefined);
/** The focus band's height when called inside MomentLayout's focus slot, else `undefined`. */
export const useFocusLimit = (): number | undefined => useContext(FocusLimit);

/**
 * Task 9j fix (controller ruling on concern 5): inside `MomentLayout` (IONOS large) the window pieces draw their abstract
 * placeholders in the skeleton's neutral grey, as the site layouts do (J3); everywhere else `false`, every window byte
 * for byte as before (fixture `windows-pre-t12.json`, IONOS small).
 */
export const MomentNeutral = createContext(false);
/** Whether the piece this is called from sits in a MomentLayout board. */
export const useMomentNeutral = (): boolean => useContext(MomentNeutral);

/**
 * Task 12 (spec addendum 2026-12-14): the context card's quiet motion, which `MomentLayout` runs on floating elements
 * (`momentRowMotion`): `cue` 0..1 through the one soft pulse ring from the row's icon disc (0 outside its window: no
 * ring), `settle` 0..1 the check badge settling on the disc (0: none, 1: settled). `SubContentCard`'s `row` reads it;
 * everywhere else `undefined` and the row is static (IONOS small, a `place` piece, the other layouts).
 */
export type RowMotion = { cue: number; settle: number };
export const MomentRowMotion = createContext<RowMotion | undefined>(undefined);
/** The row motion of the context slot this is called from (MomentLayout's floating elements), else `undefined`. */
export const useMomentRowMotion = (): RowMotion | undefined => useContext(MomentRowMotion);

/**
 * Task 14 (spec Addendum B 2026-12-14): the inner width of the `FocusCard` this is called from (its width less its
 * padding, board px), which `HeadRow` lays its pill out against; outside a card `undefined`, and the head row keeps its
 * pill inline (CSS still wraps it rather than cut the title).
 */
export const FocusInner = createContext<number | undefined>(undefined);
/** The inner width of the enclosing `FocusCard`, else `undefined`. */
export const useFocusInner = (): number | undefined => useContext(FocusInner);
