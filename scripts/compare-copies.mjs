#!/usr/bin/env node
// Prints the prose lines a plugin file has that its UDS-repo twin does not.
//
// Usage: node scripts/compare-copies.mjs --plugin <file> [--upstream <file>]
//   Without --upstream (no twin), every prose line counts as plugin-only.
// Exit 0 always when the plugin file reads; 2 when it does not.
//
// Use before deleting a plugin file as a copy of UDS-repo text: each line it prints either moves
// to a file the plugin keeps or is named as dropped in the commit. Normalisation (measured
// 2026-12-14): blank lines, table rows, code fences and links to rule files are ignored, and
// lines are compared trimmed.

import { readFileSync } from 'node:fs';

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
}

export function proseLines(text) {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('|') && !/^(```|~~~)/.test(l))
    .filter((l) => !/`rules\/[^`]+`/.test(l) && !/\]\([\w./-]+\.md\)/.test(l));
}

export function pluginOnly(pluginText, upstreamText = '') {
  const upstream = new Set(proseLines(upstreamText));
  return proseLines(pluginText).filter((l) => !upstream.has(l));
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const plugin = arg('plugin');
  const upstream = arg('upstream');
  let pluginText;
  try {
    pluginText = readFileSync(plugin, 'utf8');
  } catch {
    process.stderr.write('usage: node scripts/compare-copies.mjs --plugin <file> [--upstream <file>]\n');
    process.exit(2);
  }
  const upstreamText = upstream ? readFileSync(upstream, 'utf8') : '';
  for (const line of pluginOnly(pluginText, upstreamText)) process.stdout.write(`${line}\n`);
}
