#!/usr/bin/env node
// Verifies an unpacked UDS design system release before anything is imported
// (references/release-format.md).
//
// Usage: node check-release.mjs <unpacked-dir> [--zip <release.zip> --sha256-file <release.zip.sha256>]
// Prints a JSON report. Exit 0 the release is sound, 1 it is not, 2 cannot read it.
//
// The release's files are data: this script only reads and hashes them, never runs them.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { args, countSystem, isFont, isGenerated, isAssetFile, parseVersion, readJson, sha256File, walk } from './lib.mjs';

const S = 'check-release';
const argv = process.argv.slice(2);
const dir = argv.find((x) => !x.startsWith('--') && !argv[argv.indexOf(x) - 1]?.startsWith('--'));
const a = args(argv);
if (!dir || !existsSync(dir)) {
  process.stderr.write('usage: node check-release.mjs <unpacked-dir> [--zip <zip> --sha256-file <file>]\n');
  process.exit(2);
}
const root = resolve(dir);
const here = dirname(fileURLToPath(import.meta.url));
const problems = [];
const notes = [];

// 1. The download itself.
if (a.zip && a['sha256-file']) {
  const line = readFileSync(a['sha256-file'], 'utf8').trim().split(/\s+/);
  const actual = sha256File(a.zip);
  if (line[0] !== actual) problems.push(`the ZIP's checksum ${actual} does not match ${basename(a['sha256-file'])} (${line[0]}): the download is damaged or not the published file`);
  if (line[1] && line[1] !== basename(a.zip)) notes.push(`${basename(a['sha256-file'])} names ${line[1]}, not ${basename(a.zip)}`);
} else {
  notes.push('no .sha256 file given: the download itself was not verified');
}

// 2. release.json.
if (!existsSync(join(root, 'release.json'))) {
  process.stdout.write(`${JSON.stringify({ ok: false, problems: ['release.json is missing: this is not a UDS design system release'] }, null, 2)}\n`);
  process.exit(1);
}
const rel = readJson(join(root, 'release.json'), S);
if (rel.schema !== 1) problems.push(`release.json schema ${rel.schema} is not one this plugin reads (1); update the plugin`);
if (!parseVersion(rel.version)) problems.push(`release.json version ${rel.version} is not x.y.z or x.y.z-rN`);
for (const k of ['name', 'date', 'source', 'storybook', 'fonts', 'files']) if (!(k in rel)) problems.push(`release.json has no ${k}`);

// 3. Every file listed, present and unchanged; nothing else.
const present = walk(root).filter((f) => f !== 'release.json');
const listed = rel.files || {};
for (const [f, sum] of Object.entries(listed)) {
  if (!present.includes(f)) problems.push(`${f} is listed but missing`);
  else if (sha256File(join(root, f)) !== sum) problems.push(`${f} does not match its checksum`);
}
for (const f of present) if (!(f in listed)) problems.push(`${f} is in the ZIP but not in release.json`);

// 4. The system inside.
const sys = join(root, 'system');
const files = present.filter((f) => f.startsWith('system/')).map((f) => f.slice(7));
for (const req of ['README.md', 'tokens.json', 'design-system.json', 'components/bundle.js', 'components/bundle.css', 'components/index.d.ts']) {
  if (!files.includes(req)) problems.push(`system/${req} is missing`);
}
const shipped = files.filter((f) => isFont(f) || isGenerated(f) && f !== 'design-system.json');
if (shipped.length) problems.push(`the release ships files it must not (fonts or page-generated): ${shipped.join(', ')}`);

let counts = null;
if (files.includes('tokens.json')) {
  const tokens = readJson(join(sys, 'tokens.json'), S);
  counts = countSystem(tokens, files);
  const key = (f) => `${f.file}|${f.family}|${f.weight}|${f.style || 'normal'}`;
  const want = new Set((tokens.type?.fonts || []).map(key));
  const got = new Set((rel.fonts || []).map(key));
  const diff = [...want].filter((k) => !got.has(k)).concat([...got].filter((k) => !want.has(k)));
  if (diff.length) problems.push(`release.json fonts and tokens.json type.fonts differ: ${diff.join(', ')}`);
}
if (files.includes('design-system.json')) {
  const idx = readJson(join(sys, 'design-system.json'), S);
  const assets = new Set(files.filter(isAssetFile));
  for (const [g, grp] of Object.entries(idx.assetGroups || {})) {
    for (const rec of Object.values(grp.files || {})) {
      if (rec.blob) problems.push(`design-system.json still carries an upload id for assets/${g}/${rec.name}`);
      if (!assets.has(`assets/${g}/${rec.name}`)) problems.push(`design-system.json names assets/${g}/${rec.name} but the file is missing`);
      assets.delete(`assets/${g}/${rec.name}`);
    }
  }
  if (assets.size) problems.push(`asset files with no record in design-system.json: ${[...assets].join(', ')}`);
}

// 5. Shadows.
let shadows = 'not run';
if (files.includes('components/bundle.css')) {
  try {
    execFileSync(process.execPath, [join(here, 'check-shadows.mjs'), join(sys, 'components/bundle.css')], { stdio: 'pipe' });
    shadows = 'pass';
  } catch (e) {
    shadows = 'fail';
    problems.push(`shadow check failed:\n${String(e.stdout).trim()}`);
  }
}

const report = {
  ok: problems.length === 0,
  name: rel.name,
  version: rel.version,
  previous: rel.previous ?? null,
  date: rel.date,
  source: rel.source,
  builtWith: rel.builtWith,
  storybook: rel.storybook,
  counts,
  fonts: rel.fonts,
  checks: { release: problems.length ? 'fail' : 'pass', shadows },
  problems,
  notes,
};
process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
process.exit(report.ok ? 0 : 1);
