#!/usr/bin/env node
// Checks that a UDS design system's compiled stylesheet carries working shadows.
//
// Usage: node check-shadows.mjs <path/to/components/bundle.css>
// Exit:  0 all checks pass, 1 at least one fails, 2 cannot read the file.
//
// UDS brand stylesheets define only elevation primitives per brand and scheme
// (--protected-elevation-{xs..xl}-{x,y,blur,spread}-{small,large}, --protected-elevation-dark/-darker).
// The shadow scale that uses them (--shadow-*) and the shadow utilities come from the core
// package's Tailwind theme, and Tailwind only emits utilities it finds in scanned sources.
// A stylesheet built without them still "has" .shadow-md, but with Tailwind's generic
// default values, identical for every brand, and anything a design uses that the components
// never mention (shadow-xl, hover:shadow-top-md, ...) is missing altogether.

import { readFileSync } from 'node:fs';

const file = process.argv[2];
let css;
try {
  css = readFileSync(file, 'utf8');
} catch {
  process.stderr.write('usage: node check-shadows.mjs <path/to/components/bundle.css>\n');
  process.exit(2);
}

const results = [];
const check = (ok, label, detail = '') => results.push({ ok, label, detail });

// Selectors present in the stylesheet, unescaped (".hover\:shadow-md" -> "hover:shadow-md").
const selectors = new Set(
  [...css.matchAll(/\.((?:[\w-]|\\.)+)/g)].map((m) => m[1].replace(/\\(.)/g, '$1')),
);
const missing = (names) => names.filter((n) => !selectors.has(n));

// 1. Elevation primitives exist per brand.
const brandBlocks = [...css.matchAll(/\[data-brand=(\w+)\][^{]*\{[^}]*--protected-elevation-md-y-small\s*:/g)];
const brands = new Set(brandBlocks.map((m) => m[1]));
check(brands.size > 0, 'brand elevation primitives (--protected-elevation-*)', `defined for: ${[...brands].join(', ') || 'none'}`);

// 2. The shadow scale exists and is built from the elevation primitives.
const scale = ['xs', 'sm', 'md', 'lg', 'xl'];
const defs = Object.fromEntries(
  [...css.matchAll(/(--shadow-(2xs|xs|sm|md|lg|xl|2xl))\s*:\s*([^;}]+)/g)].map((m) => [m[2], m[3]]),
);
const undefinedScale = scale.filter((s) => !(s in defs));
check(undefinedScale.length === 0, 'shadow scale defined (--shadow-xs … --shadow-xl)', undefinedScale.length ? `missing: ${undefinedScale.map((s) => `--shadow-${s}`).join(', ')}` : '');
const notElevation = scale.filter((s) => s in defs && !defs[s].includes('--protected-elevation'));
check(
  undefinedScale.length === 0 && notElevation.length === 0,
  'shadow scale uses the brand elevation primitives',
  notElevation.length ? `not from --protected-elevation-*: ${notElevation.map((s) => `--shadow-${s}`).join(', ')}` : '',
);

// 3. Every var(--shadow-*) a component reads resolves.
const used = new Set([...css.matchAll(/var\((--shadow-[\w-]+)/g)].map((m) => m[1]));
const declared = new Set([...css.matchAll(/(--shadow-[\w-]+)\s*:/g)].map((m) => m[1]));
const unresolved = [...used].filter((v) => !declared.has(v));
check(unresolved.length === 0, 'every var(--shadow-*) used by components is defined', unresolved.length ? `undefined: ${unresolved.join(', ')} (falls back to the hard-coded default)` : '');

// 4. Tailwind shadow utilities follow the UDS scale, not Tailwind's generic defaults.
const tailwindDefaults = {
  'shadow-sm': '0 1px 3px 0',
  'shadow-md': '0 4px 6px -1px',
  'shadow-lg': '0 10px 15px -3px',
  'shadow-xl': '0 20px 25px -5px',
};
const generic = Object.entries(tailwindDefaults)
  .filter(([cls, sig]) => new RegExp(`\\.${cls}\\{--tw-shadow:${sig.replace(/ /g, ' ')}`).test(css))
  .map(([cls]) => cls);
check(generic.length === 0, 'shadow-* utilities carry UDS values', generic.length ? `Tailwind's generic defaults, same for every brand: ${generic.join(', ')}` : '');

// 5. The utilities designs reach for are all generated.
const tw = ['shadow-2xs', 'shadow-xs', 'shadow-sm', 'shadow-md', 'shadow-lg', 'shadow-xl', 'shadow-2xl', 'shadow-none'];
const uds = ['top', 'bottom'].flatMap((d) => scale.map((s) => `shadow-${d}-${s}`));
const states = ['hover', 'active'].flatMap((v) => uds.map((u) => `${v}:${u}`));
const m1 = missing(tw);
const m2 = missing(uds);
const m3 = missing(states);
check(m1.length === 0, 'Tailwind shadow utilities generated', m1.length ? `missing: ${m1.join(', ')}` : '');
check(m2.length === 0, 'UDS directional shadow utilities generated (shadow-top-*, shadow-bottom-*)', m2.length ? `missing: ${m2.join(', ')}` : '');
check(m3.length === 0, 'hover: and active: variants of the directional utilities generated', m3.length ? `missing ${m3.length} of ${states.length}, e.g. ${m3.slice(0, 4).join(', ')}` : '');

// 6. No shadow-* utility sets the shadow colour to something that is not a colour.
const badColor = [...css.matchAll(/\.(shadow-[\w-]+)\{--tw-shadow-color:([^;}]+)/g)]
  .filter((m) => /^-?[\d.]+(rem|px|em|%)?$/.test(m[2].trim()))
  .map((m) => `${m[1]} (${m[2].trim()})`);
check(badColor.length === 0, 'shadow colour utilities hold colours', badColor.length ? `not a colour: ${badColor.join(', ')}` : '');

let failed = 0;
for (const r of results) {
  if (!r.ok) failed++;
  process.stdout.write(`${r.ok ? 'PASS' : 'FAIL'}  ${r.label}${r.detail ? `\n      ${r.detail}` : ''}\n`);
}
process.stdout.write(failed ? `\n${failed} shadow check(s) failed.\n` : '\nShadows OK.\n');
process.exit(failed ? 1 : 0);
