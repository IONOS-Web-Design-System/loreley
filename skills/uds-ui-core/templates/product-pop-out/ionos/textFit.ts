/**
 * Task 14 (spec Addendum B 2026-12-14): a width estimate of Overpass text, so a template can choose a layout before
 * Chromium lays it out (the head row's pill on a line of its own, a context title on two lines): the same answer in a
 * test, on a Mac and in the render container, and the same answer MomentLayout reads to move the cursor with it.
 *
 * Advances in font units (2000 per em) of the render workspace's `public/fonts/Overpass-Regular.woff2` and
 * `Overpass-SemiBold.woff2` (fontkit, 2026-12-14): U+0020–U+007E, then U+00A0–U+00FF, then `EXTRA`'s code points. Kerning
 * is left out (it only tightens Overpass text), soft hyphens and zero-width characters take no room, and a character the
 * table lacks takes the widest advance. `textFit.test.ts` holds it against Chromium's own widths: never under them, at
 * most 3 % over. `fits` adds room for advances a renderer rounds to whole pixels.
 */
const ASCII = {
  400: [470, 546, 806, 1366, 1176, 1740, 1354, 428, 686, 686, 1066, 1290, 450, 798, 450, 980, 1284, 746, 1224, 1204, 1242, 1242, 1194, 1044, 1222, 1194, 450, 450, 1290, 1290, 1290, 1028, 1618, 1358, 1312, 1294, 1364, 1198, 1124, 1376, 1400, 566, 1092, 1320, 1118, 1608, 1416, 1460, 1260, 1460, 1330, 1198, 1166, 1378, 1304, 1680, 1206, 1282, 1300, 752, 980, 752, 1290, 980, 736, 1052, 1124, 1000, 1124, 1076, 666, 1126, 1126, 508, 508, 1062, 524, 1694, 1126, 1116, 1130, 1126, 778, 938, 756, 1126, 1024, 1430, 1034, 1058, 1010, 744, 544, 744, 1290],
  600: [490, 582, 859, 1392, 1197, 1715, 1399, 470, 725, 725, 1092, 1278, 482, 819, 474, 1023, 1305, 782, 1223, 1201, 1271, 1228, 1217, 1063, 1246, 1217, 474, 474, 1278, 1278, 1278, 1023, 1652, 1408, 1358, 1283, 1402, 1232, 1141, 1367, 1428, 583, 1107, 1384, 1128, 1615, 1430, 1450, 1271, 1450, 1363, 1217, 1192, 1408, 1344, 1690, 1306, 1339, 1286, 774, 1023, 774, 1278, 988, 866, 1094, 1144, 1055, 1144, 1102, 704, 1145, 1164, 546, 546, 1100, 562, 1732, 1164, 1127, 1148, 1145, 815, 969, 775, 1164, 1085, 1474, 1114, 1110, 1061, 759, 582, 759, 1278],
} as const;
const LATIN1 = {
  400: [470, 542, 1030, 1194, 1266, 1132, 544, 1066, 736, 1718, 900, 1030, 1290, 0, 1718, 736, 818, 1290, 724, 728, 736, 1136, 1262, 450, 736, 398, 934, 1030, 1364, 1452, 1626, 1028, 1358, 1358, 1358, 1358, 1358, 1358, 1722, 1294, 1198, 1198, 1198, 1198, 566, 566, 566, 566, 1364, 1416, 1460, 1460, 1460, 1460, 1460, 1290, 1460, 1378, 1378, 1378, 1378, 1282, 1264, 1124, 1052, 1052, 1052, 1052, 1052, 1052, 1714, 1000, 1076, 1076, 1076, 1076, 508, 508, 508, 508, 1116, 1126, 1116, 1116, 1116, 1116, 1116, 1290, 1116, 1126, 1126, 1126, 1126, 1058, 1130, 1058],
  600: [490, 580, 1073, 1203, 1292, 1186, 582, 1068, 866, 1706, 895, 1091, 1278, 0, 1706, 866, 828, 1278, 738, 726, 866, 1174, 1286, 474, 866, 432, 933, 1091, 1414, 1496, 1663, 1023, 1408, 1408, 1408, 1408, 1408, 1408, 1784, 1283, 1232, 1232, 1232, 1232, 583, 583, 583, 583, 1402, 1430, 1450, 1450, 1450, 1450, 1450, 1278, 1450, 1408, 1408, 1408, 1408, 1339, 1282, 1145, 1094, 1094, 1094, 1094, 1094, 1094, 1712, 1055, 1102, 1102, 1102, 1102, 546, 546, 546, 546, 1127, 1164, 1127, 1127, 1127, 1127, 1127, 1278, 1127, 1164, 1164, 1164, 1164, 1110, 1148, 1110],
} as const;
/** Hyphen, en and em dash, the single and double quotes, bullet, ellipsis, euro, the single guillemets. */
const EXTRA_CODES = [0x2010, 0x2013, 0x2014, 0x2018, 0x2019, 0x201A, 0x201C, 0x201D, 0x201E, 0x2022, 0x2026, 0x20AC, 0x2039, 0x203A];
const EXTRA = {
  400: [798, 1020, 1180, 450, 450, 450, 868, 868, 868, 840, 1882, 1238, 616, 616],
  600: [819, 1008, 1168, 482, 482, 482, 934, 934, 934, 850, 2036, 1260, 655, 655],
} as const;
const UPM = 2000;
/** The widest advance of each table: a character the table lacks is never narrower. */
const WIDEST = { 400: 1882, 600: 2036 } as const;
/** No room: the soft hyphen (U+00AD, drawn only where a line breaks at it) and the zero-width characters. */
const NO_ROOM = /[­​-‍⁠﻿]/u;

/** The advance of one code point, in font units. */
function advance(cp: number, w: 400 | 600): number {
  if (cp >= 0x20 && cp <= 0x7e) return ASCII[w][cp - 0x20]!;
  if (cp >= 0xa0 && cp <= 0xff) return LATIN1[w][cp - 0xa0]!;
  const at = EXTRA_CODES.indexOf(cp);
  return at >= 0 ? EXTRA[w][at]! : WIDEST[w];
}

/** The estimated width in px of `text` set in Overpass at `size` px: SemiBold's advances from weight 500, Regular's below. */
export function textWidth(text: string, size: number, weight: number): number {
  const w = weight >= 500 ? 600 : 400;
  let units = 0;
  for (const ch of text) if (!NO_ROOM.test(ch)) units += advance(ch.codePointAt(0)!, w);
  return (units * size) / UPM;
}

/** The room `fits` keeps on top of the estimate: a renderer that rounds each advance to a whole pixel (Chromium without
 *  subpixel positioning) can lay a line out a little wider than its sum. */
export const FIT_SLACK = 1.04;
export const FIT_PAD = 2;

/** Whether text of estimated width `width` fits into `room` px. */
export const fits = (width: number, room: number): boolean => width * FIT_SLACK + FIT_PAD <= room;

/**
 * Fix round 1 (Task 14, F4): the lines a wrapping label takes in `width` px, filled the way Chromium fills a line: greedy,
 * breaking at a space, after a hard hyphen ("Praxis-/Website") or at a soft hyphen (U+00AD, where `./hyphenate` allows
 * one; a break there draws a hyphen), each
 * line given `fits`' room. `hyphenated` is the label as the template draws it (with its soft hyphens). A piece wider than
 * the whole width counts the lines it is cut into (`overflowWrap: 'anywhere'`).
 */
export function lineCount(hyphenated: string, size: number, weight: number, width: number): number {
  const w = (s: string) => textWidth(s, size, weight);
  const hyphen = w('‐');
  // break opportunities: after a space (the space hangs), after a hard hyphen, or at a soft hyphen (a hyphen is drawn)
  const pieces: { text: string; soft: boolean }[] = [];
  let cur = '';
  for (const ch of hyphenated) {
    if (ch === '­') { pieces.push({ text: cur, soft: true }); cur = ''; }
    else if (ch === ' ') { pieces.push({ text: `${cur} `, soft: false }); cur = ''; }
    else if ((ch === '-' || ch === '\u2010') && cur !== '') { pieces.push({ text: `${cur}${ch}`, soft: false }); cur = ''; }
    else cur += ch;
  }
  pieces.push({ text: cur, soft: false });
  let lines = 1;
  let line = '';
  for (const p of pieces) {
    const next = line + p.text;
    const shown = (p.soft ? w(next) + hyphen : w(next.trimEnd()));
    if (line !== '' && !fits(shown, width)) {
      lines += 1;
      line = p.text;
    } else line = next;
    // a piece wider than a whole line is cut anywhere
    while (!fits(w(line.trimEnd()), width) && line.trimEnd().length > 1) {
      let k = line.length - 1;
      while (k > 1 && !fits(w(line.slice(0, k)), width)) k -= 1;
      line = line.slice(k);
      lines += 1;
    }
  }
  return lines;
}

/** Whether every word of `text` fits a line of `width` px by itself: a wrapping title then breaks between its words only
 *  (no hyphen inside a word that would fit, "eigenstän-/dig"), and is hyphenated only when a word cannot. */
export const wordsFit = (text: string, size: number, weight: number, width: number): boolean =>
  text.split(/\s+/).every((word) => fits(textWidth(word, size, weight), width));
