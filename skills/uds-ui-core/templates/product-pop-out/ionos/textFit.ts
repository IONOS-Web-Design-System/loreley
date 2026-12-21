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

/**
 * Task 6g: the app-frame layouts' UI face (Open Sans, `layoutKit.tsx`) and the code variant's (Overpass Mono), so their
 * words are fitted from the face they are set in (before, Open Sans was Overpass taken 12 % wider). Advances in font
 * units (2000 per em) of the render workspace's `OpenSans-Regular.woff2` / `OpenSans-SemiBold.woff2`, measured with
 * Chromium's canvas at 2000 px (2026-12-21), in the same three ranges as Overpass's; Overpass Mono is monospaced.
 */
const OPEN_SANS_ASCII = {
  400: [520, 528, 797, 1292, 1144, 1653, 1457, 438, 590, 590, 1102, 1144, 518, 644, 525, 733, 1144, 1144, 1144, 1144, 1144, 1144, 1144, 1144, 1144, 1144, 525, 525, 1144, 1144, 1144, 863, 1793, 1265, 1292, 1260, 1451, 1111, 1032, 1454, 1475, 559, 537, 1225, 1044, 1799, 1506, 1556, 1203, 1556, 1234, 1097, 1102, 1458, 1192, 1847, 1155, 1118, 1145, 654, 733, 654, 1144, 876, 555, 1111, 1224, 958, 1224, 1123, 673, 1086, 1227, 505, 505, 1051, 505, 1852, 1227, 1203, 1224, 1224, 817, 953, 713, 1227, 999, 1550, 1047, 1002, 938, 750, 1099, 750, 1144],
  600: [520, 551, 871, 1292, 1144, 1728, 1479, 485, 634, 634, 1096, 1144, 544, 644, 548, 780, 1144, 1144, 1144, 1144, 1144, 1144, 1144, 1144, 1144, 1144, 548, 548, 1144, 1144, 1144, 909, 1794, 1322, 1318, 1268, 1466, 1116, 1065, 1451, 1503, 610, 600, 1276, 1087, 1843, 1566, 1574, 1229, 1574, 1277, 1100, 1130, 1485, 1246, 1891, 1245, 1184, 1151, 658, 780, 658, 1144, 850, 640, 1160, 1245, 993, 1245, 1152, 724, 1108, 1271, 558, 558, 1146, 558, 1908, 1271, 1221, 1245, 1245, 863, 974, 791, 1271, 1068, 1631, 1102, 1070, 957, 770, 1101, 770, 1144],
} as const;
const OPEN_SANS_LATIN1 = {
  400: [520, 528, 1144, 1144, 1144, 1144, 1099, 1027, 1159, 1664, 706, 991, 1144, 0, 1664, 1000, 856, 1144, 695, 695, 555, 1236, 1310, 525, 443, 695, 747, 991, 1480, 1536, 1557, 863, 1265, 1265, 1265, 1265, 1265, 1265, 1736, 1260, 1111, 1111, 1111, 1111, 559, 559, 559, 559, 1451, 1506, 1556, 1556, 1556, 1556, 1556, 1144, 1556, 1458, 1458, 1458, 1458, 1118, 1203, 1245, 1111, 1111, 1111, 1111, 1111, 1111, 1725, 958, 1123, 1123, 1123, 1123, 505, 505, 505, 505, 1199, 1227, 1203, 1203, 1203, 1203, 1203, 1144, 1203, 1227, 1227, 1227, 1227, 1002, 1224, 1002],
  600: [520, 551, 1144, 1144, 1144, 1144, 1101, 1000, 1187, 1664, 736, 1111, 1144, 0, 1664, 1000, 856, 1144, 727, 727, 640, 1278, 1310, 548, 427, 727, 762, 1111, 1570, 1643, 1624, 909, 1322, 1322, 1322, 1322, 1322, 1322, 1820, 1268, 1116, 1116, 1116, 1116, 610, 610, 610, 610, 1466, 1566, 1574, 1574, 1574, 1574, 1574, 1144, 1574, 1485, 1485, 1485, 1485, 1184, 1229, 1334, 1160, 1160, 1160, 1160, 1160, 1160, 1779, 993, 1152, 1152, 1152, 1152, 558, 558, 558, 558, 1219, 1271, 1221, 1221, 1221, 1221, 1221, 1144, 1221, 1271, 1271, 1271, 1271, 1070, 1245, 1070],
} as const;
const OPEN_SANS_EXTRA = {
  400: [644, 1000, 2000, 339, 339, 489, 697, 697, 817, 752, 1556, 1144, 601, 601],
  600: [644, 1000, 2000, 387, 387, 530, 794, 794, 922, 752, 1633, 1144, 669, 669],
} as const;
const OPEN_SANS_WIDEST = { 400: 2000, 600: 2000 } as const;
/** Overpass Mono's one advance (font units). */
const MONO_ADVANCE = 1232;

/** The face a width is estimated for: Overpass (the default, every caller before Task 6g), Open Sans, Overpass Mono. */
export type Face = 'overpass' | 'open-sans' | 'mono';

/** The advance of one code point, in font units. */
function advance(cp: number, w: 400 | 600, face: Face = 'overpass'): number {
  if (face === 'mono') return MONO_ADVANCE;
  const [ascii, latin1, extra, widest] = face === 'open-sans'
    ? [OPEN_SANS_ASCII, OPEN_SANS_LATIN1, OPEN_SANS_EXTRA, OPEN_SANS_WIDEST] as const
    : [ASCII, LATIN1, EXTRA, WIDEST] as const;
  if (cp >= 0x20 && cp <= 0x7e) return ascii[w][cp - 0x20]!;
  if (cp >= 0xa0 && cp <= 0xff) return latin1[w][cp - 0xa0]!;
  const at = EXTRA_CODES.indexOf(cp);
  return at >= 0 ? extra[w][at]! : widest[w];
}

/** The estimated width in px of `text` set in `face` (Overpass by default) at `size` px: the SemiBold advances from
 *  weight 500, the Regular ones below. */
export function textWidth(text: string, size: number, weight: number, face: Face = 'overpass'): number {
  const w = weight >= 500 ? 600 : 400;
  let units = 0;
  for (const ch of text) if (!NO_ROOM.test(ch)) units += advance(ch.codePointAt(0)!, w, face);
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
export function lineCount(hyphenated: string, size: number, weight: number, width: number, face: Face = 'overpass'): number {
  const w = (s: string) => textWidth(s, size, weight, face);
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
export const wordsFit = (text: string, size: number, weight: number, width: number, face: Face = 'overpass'): boolean =>
  text.split(/\s+/).every((word) => fits(textWidth(word, size, weight, face), width));
