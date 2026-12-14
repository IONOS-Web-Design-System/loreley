import { isValidElement, type ReactElement, type ReactNode } from 'react';

/**
 * Task 14: MomentLayout reads what a slot callback returned (the element, unexpanded) to lay out around the template
 * pieces inside it — the focused card's `HeadRow` (its pill on its own line moves the block) and the `ResultCard` (a
 * taller card is reserved below the focused card). Only elements written in the callback's tree are seen: a piece inside
 * a component of the composition's own is not (MomentLayout then keeps today's layout).
 */
const childrenOf = (node: ReactNode): ReactNode[] => {
  if (Array.isArray(node)) return node.flatMap(childrenOf);
  if (!isValidElement(node)) return [];
  const c = (node.props as { children?: ReactNode }).children;
  return c === undefined ? [] : Array.isArray(c) ? c.flat() : [c];
};

/** The first element of `type` under `node` (depth first, `node` included), with the nearest ancestor of `within` (or
 *  undefined) it sits in. */
export function findElement(node: ReactNode, type: unknown, within?: unknown, outer?: ReactElement): { el: ReactElement; in?: ReactElement } | undefined {
  if (Array.isArray(node)) {
    for (const k of node) { const r = findElement(k, type, within, outer); if (r) return r; }
    return undefined;
  }
  if (!isValidElement(node)) return undefined;
  if (node.type === type) return { el: node, ...(outer ? { in: outer } : {}) };
  const next = within !== undefined && node.type === within ? node : outer;
  for (const k of childrenOf(node)) { const r = findElement(k, type, within, next); if (r) return r; }
  return undefined;
}
