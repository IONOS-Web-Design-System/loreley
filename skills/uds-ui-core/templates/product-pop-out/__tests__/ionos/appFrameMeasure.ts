/**
 * Task 6g: the in-page measures the app-frame checks run in Chromium (`layoutInChromium`), shared by the tests and kept
 * in one place so a test and its fixture read the same numbers.
 *
 * `BLANK`: how much of each window body is blank. A scene is a `[data-scene]` element; its window body is every
 * `[data-window-body]` in it (an AppWindow layout's body) and, in a ContainerShell, each `[data-area]` clipped to the shell
 * (the work area runs on under the shell's bottom edge, which hides it). The content is what draws: each text run's own
 * line boxes (a Range over the text, not the block's width), an `svg`, `img` or `canvas`, and a box that paints (a
 * background colour or image, or a mask) with no element inside it (a bar, a disc, a glyph); a painted surface with
 * content in it (a card, a tile, a hero's colour, a code pane) is void where its content is not (fix round 1: a colour
 * slab is no content). The body is laid in 8 px
 * cells; a cell counts as filled when it lies within 24 px of content (the layouts' paddings and gaps are 10–28 px), and
 * the blank share is the rest. It returns, per scene, `{ blank, cells }`.
 *
 * `WHOLE`: every text slot's words show whole. For each element with a direct text node: the text is not cut by an
 * ellipsis (a one-line box whose content is wider than it), not hidden by a line clamp (its content taller than its box),
 * not sliced by a clipping ancestor, and no word breaks across lines except at a soft or hard hyphen. Task 6l (R50): the
 * ellipsis test is exact. Chromium draws the "…" as soon as the line is wider than the box at all (0.06 px drew one), and
 * `scrollWidth` / `clientWidth` are whole pixels, so the old `scrollWidth > clientWidth + 1` let up to ~1.5 px of overflow,
 * and its "…", through. It now compares the text's own width (a Range over the element's content) with the content box's
 * used width (`getComputedStyle().width`, in layout px; a transform's scale taken out, as in the shipped site's page). It returns the
 * problems and the count of text elements it checked (anti-vacuity), and each checked element's font size against the
 * `data-fit-base` size its slot declares, when it does.
 *
 * `SHOWN` (Task 6j): the words a window body shows whole. Per scene, the text (soft hyphens dropped) of every element in a
 * `[data-window-body]` with a direct text node that lies inside each clipping ancestor (2 px kept for the chat bubble's
 * headroom and trim) and clear of the highlight (`[data-compact-highlight]`), so a message hidden or cut by the chat
 * column's clip, or under the card, is not in the list.
 */
export const SHOWN = `
const out = {};
for (const scene of document.querySelectorAll('[data-scene]')) {
  const seen = [];
  const hl = scene.querySelector('[data-compact-highlight]')?.getBoundingClientRect();
  for (const body of scene.querySelectorAll('[data-window-body]')) for (const e of body.querySelectorAll('*')) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    let inside = !hl || r.right <= hl.left + 2 || r.left >= hl.right - 2 || r.bottom <= hl.top + 2 || r.top >= hl.bottom - 2;
    for (let a = e.parentElement; a && a !== scene; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.overflow === 'visible' && s.overflowX === 'visible' && s.overflowY === 'visible') continue;
      const c = a.getBoundingClientRect();
      if (r.top < c.top - 2 || r.bottom > c.bottom + 2 || r.left < c.left - 2 || r.right > c.right + 2) { inside = false; break; }
    }
    if (inside) seen.push(e.textContent.replaceAll('\\u00AD', '').trim());
  }
  out[scene.getAttribute('data-scene')] = seen;
}
return out;`;

export const BLANK = `
const CELL = 8, NEAR = 24;
const out = {};
const content = (root, clip) => {
  const rects = [];
  const push = (r) => { const l = Math.max(r.left, clip.l), t = Math.max(r.top, clip.t), rr = Math.min(r.right, clip.r), b = Math.min(r.bottom, clip.b); if (rr > l && b > t) rects.push([l, t, rr, b]); };
  for (const e of root.querySelectorAll('*')) {
    const cs = getComputedStyle(e);
    if (cs.visibility === 'hidden') continue;
    let hidden = false;
    for (let a = e; a && a !== root; a = a.parentElement) if (Number(getComputedStyle(a).opacity) === 0) { hidden = true; break; }
    if (hidden) continue;
    const tag = e.tagName.toLowerCase();
    if (tag === 'svg' || tag === 'img' || tag === 'canvas') { push(e.getBoundingClientRect()); continue; }
    if (e.closest('svg')) continue;
    for (const n of e.childNodes) {
      if (n.nodeType !== 3 || !n.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) push(r);
    }
    if (e.firstElementChild) continue;
    const paints = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none' || (cs.webkitMaskImage && cs.webkitMaskImage !== 'none') || (cs.maskImage && cs.maskImage !== 'none');
    if (paints) push(e.getBoundingClientRect());
  }
  return rects;
};
// the share of the body's height in horizontal bands with no content within NEAR (a blank lower half, a blank gap)
const bandsOf = (bodies) => {
  let rows = 0, empty = 0;
  for (const [el, clip] of bodies) {
    const rects = content(el, clip);
    for (let y = clip.t; y + CELL <= clip.b + 0.5; y += CELL) {
      rows += 1;
      const cy = y + CELL / 2;
      if (!rects.some(([, t, , b]) => cy >= t - NEAR && cy <= b + NEAR)) { empty += 1; if (globalThis.__bandsDebug) globalThis.__bandsDebug.push(Math.round(y - clip.t)); }
    }
  }
  return rows ? empty / rows : 1;
};
for (const scene of document.querySelectorAll('[data-scene]')) {
  const id = scene.getAttribute('data-scene');
  const bodies = [];
  for (const b of scene.querySelectorAll('[data-window-body]')) { const r = b.getBoundingClientRect(); bodies.push([b, { l: r.left, t: r.top, r: r.right, b: r.bottom }]); }
  for (const a of scene.querySelectorAll('[data-area]')) {
    const shell = a.closest('[data-shell]').getBoundingClientRect();
    const r = a.getBoundingClientRect();
    bodies.push([a, { l: Math.max(r.left, shell.left), t: Math.max(r.top, shell.top), r: Math.min(r.right, shell.right), b: Math.min(r.bottom, shell.bottom) }]);
  }
  let cells = 0, empty = 0;
  for (const [el, clip] of bodies) {
    const rects = content(el, clip);
    for (let y = clip.t; y + CELL <= clip.b + 0.5; y += CELL) for (let x = clip.l; x + CELL <= clip.r + 0.5; x += CELL) {
      cells += 1;
      const cx = x + CELL / 2, cy = y + CELL / 2;
      if (!rects.some(([l, t, r, b]) => cx >= l - NEAR && cx <= r + NEAR && cy >= t - NEAR && cy <= b + NEAR)) empty += 1;
    }
  }
  out[id] = { blank: cells ? empty / cells : 1, bands: bandsOf(bodies), per: bodies.map((b) => Math.round(bandsOf([b]) * 1000) / 10), cells, bodies: bodies.length };
}
return out;`;

export const WHOLE = `
const problems = [];
let checked = 0;
const sizes = [];
for (const scene of document.querySelectorAll('[data-scene]')) {
  const id = scene.getAttribute('data-scene');
  for (const e of scene.querySelectorAll('*')) {
    const texts = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (!texts.length) continue;
    const cs = getComputedStyle(e);
    if (cs.visibility === 'hidden') continue;
    const r = e.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    checked += 1;
    const text = e.textContent.replaceAll('\\u00AD', '').trim().slice(0, 60);
    // the clip: every clipping ancestor inside the scene
    let c = { l: -1e9, t: -1e9, r: 1e9, b: 1e9 };
    for (let a = e.parentElement; a && a !== scene; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.overflow === 'visible' && s.overflowX === 'visible' && s.overflowY === 'visible') continue;
      const ar = a.getBoundingClientRect();
      c = { l: Math.max(c.l, ar.left), t: Math.max(c.t, ar.top), r: Math.min(c.r, ar.right), b: Math.min(c.b, ar.bottom) };
    }
    const outside = r.right <= c.l + 0.5 || r.left >= c.r - 0.5 || r.bottom <= c.t + 0.5 || r.top >= c.b - 0.5;
    if (outside) continue;
    if (cs.textOverflow === 'ellipsis' && cs.display !== 'inline') {
      // the text's width against the content box's, both in layout px (Chromium decides the ellipsis in 1/64 px)
      const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
      const used = parseFloat(cs.width);
      const outer = cs.boxSizing === 'border-box' ? used : used + pad;
      const scale = outer > 0 ? r.width / outer : 1;
      const content = cs.boxSizing === 'border-box' ? used - pad : used;
      const range = document.createRange();
      range.selectNodeContents(e);
      const line = range.getBoundingClientRect().width / scale;
      if (line > content + 0.01) problems.push({ scene: id, text, why: 'ellipsis ' + line.toFixed(2) + ' > ' + content.toFixed(2) });
    }
    else if (e.scrollWidth > e.clientWidth + 1 && cs.display !== 'inline') problems.push({ scene: id, text, why: 'overflows ' + e.scrollWidth + ' > ' + e.clientWidth });
    if (cs.webkitLineClamp && cs.webkitLineClamp !== 'none' && e.scrollHeight > e.clientHeight + 1) problems.push({ scene: id, text, why: 'clamped ' + e.scrollHeight + ' > ' + e.clientHeight });
    if (r.left < c.l - 1 || r.right > c.r + 1 || r.top < c.t - 1 || r.bottom > c.b + 1) problems.push({ scene: id, text, why: 'sliced by a clip' });
    // a word broken across lines: two adjacent letters on different lines, with no hyphen (soft or hard) between them
    for (const n of texts) {
      const s = n.textContent;
      const range = document.createRange();
      let prevTop = null, prevCh = '';
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === '\\u00AD') { prevCh = ch; continue; }
        range.setStart(n, i); range.setEnd(n, i + 1);
        const rr = range.getClientRects()[0];
        if (!rr) continue;
        // a break right after a soft or hard hyphen or a space is a word boundary (Chromium may report the first letter after
        // a soft-hyphen break on the line before, so the char before it counts too)
        const near = (s[i - 1] ?? '') + (s[i - 2] ?? '');
        if (prevTop !== null && rr.top > prevTop + 2 && /[\\p{L}\\p{N}]/u.test(ch) && /[\\p{L}\\p{N}]/u.test(prevCh) && !/[\\u00AD\\s\\-\\u2010]/u.test(near)) {
          problems.push({ scene: id, text, why: 'word broken without a hyphen at ' + i });
          break;
        }
        if (!/\\s/.test(ch)) { prevTop = rr.top; }
        prevCh = ch;
      }
    }
    const base = e.closest('[data-fit-base]');
    if (base) sizes.push({ scene: id, text, size: parseFloat(cs.fontSize), base: Number(base.getAttribute('data-fit-base')) });
  }
}
return { problems, checked, sizes };`;
