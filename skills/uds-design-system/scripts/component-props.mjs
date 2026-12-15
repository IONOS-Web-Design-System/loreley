#!/usr/bin/env node
// Replaces each design-system component page's "## Props" section with a table generated from the
// Storybook docgen, so props, types and defaults come from the code instead of a hand-written table
// that lags it (UDS team `sync`, references/uds-team.md).
//
// Usage: node component-props.mjs --manifest <storybook-build>/manifests/components.json --system <system root>
//   <storybook-build>: `storybook build` output of the same commit the bundle was built from.
//   <system root>: the folder holding components/<Name>/README.md.
// Prints {updated, noReadme, noDocgen} as JSON. Exit 0; 2 when the manifest cannot be read.
//
// Each manifest component's `docgen.$ref` (`<file>#/json/pointer`, relative to the manifest) leads
// to its docgen entry; the table is built from its `argTypes`: `table.type.summary`,
// `table.defaultValue.summary` (else —) and `description`. A page with no "## Props" section gets
// one before its first "## " heading.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

// RFC 6901 JSON pointer, '#/a/b' or '/a/b'.
function pointer(doc, ptr) {
  const parts = ptr.replace(/^#?\/?/, '').split('/').filter((p) => p !== '');
  let cur = doc;
  for (const raw of parts) {
    const key = raw.replace(/~1/g, '/').replace(/~0/g, '~');
    if (cur == null || !(key in cur)) return undefined;
    cur = cur[key];
  }
  return cur;
}

const cell = (s) => String(s).replace(/\s*\n\s*/g, ' ').replace(/\|/g, '\\|').trim();

export function propsTable(argTypes) {
  const rows = Object.entries(argTypes).map(([name, a]) => {
    const type = a?.table?.type?.summary ?? a?.type?.name ?? '';
    const def = a?.table?.defaultValue?.summary;
    const desc = a?.description ?? '';
    return `| \`${cell(name)}\` | \`${cell(type)}\` | ${def == null || def === '' ? '—' : `\`${cell(def)}\``} | ${cell(desc)} |`;
  });
  return ['| Prop | Type | Default | Description |', '| --- | --- | --- | --- |', ...rows].join('\n');
}

export function replaceProps(readme, table) {
  const section = `## Props\n\n${table}\n\n`;
  const start = readme.search(/^## Props[ \t]*$/m);
  if (start >= 0) {
    const after = readme.slice(start + 1).search(/^## /m);
    const end = after >= 0 ? start + 1 + after : readme.length;
    return readme.slice(0, start) + section + readme.slice(end);
  }
  const first = readme.search(/^## /m);
  return first >= 0 ? readme.slice(0, first) + section + readme.slice(first) : `${readme.replace(/\n*$/, '\n\n')}${section}`;
}

const manifestPath = arg('manifest');
const system = arg('system');
let manifest;
try {
  manifest = readJson(manifestPath);
} catch {
  process.stderr.write('usage: node component-props.mjs --manifest <storybook-build>/manifests/components.json --system <system root>\n');
  process.exit(2);
}

const report = { updated: [], noReadme: [], noDocgen: [] };
for (const c of Object.values(manifest.components ?? {})) {
  const ref = c?.docgen?.$ref;
  let docgen;
  if (ref) {
    const [file, ptr = ''] = ref.split('#');
    const path = resolve(dirname(manifestPath), file);
    if (existsSync(path)) docgen = pointer(readJson(path), ptr);
  }
  if (!docgen?.argTypes) {
    report.noDocgen.push(c.name);
    continue;
  }
  const readme = join(system, 'components', c.name, 'README.md');
  if (!existsSync(readme)) {
    report.noReadme.push(c.name);
    continue;
  }
  writeFileSync(readme, replaceProps(readFileSync(readme, 'utf8'), propsTable(docgen.argTypes)));
  report.updated.push(c.name);
}
for (const k of Object.keys(report)) report[k].sort();
process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
