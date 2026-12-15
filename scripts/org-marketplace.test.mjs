// Tests for org-marketplace.mjs. Run: node --test scripts/org-marketplace.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = join(ROOT, 'scripts', 'org-marketplace.mjs');
const pub = JSON.parse(readFileSync(join(ROOT, '.claude-plugin', 'marketplace.json'), 'utf8'));
const gen = (...args) => JSON.parse(execFileSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' }));

test('org marketplace mirrors the public one except the source', () => {
  const org = gen();
  assert.equal(org.name, pub.name);
  assert.deepEqual(org.renames, pub.renames);
  assert.deepEqual(org.plugins.map((p) => p.name), pub.plugins.map((p) => p.name));
  for (const [i, p] of org.plugins.entries()) {
    const { source, ...rest } = p;
    const { source: _, ...pubRest } = pub.plugins[i];
    assert.deepEqual(rest, pubRest, `${p.name}: every field but source is the public entry's`);
    assert.deepEqual(source, { source: 'github', repo: 'IONOS-Web-Design-System/uds-orchestrator', ref: 'main' });
  }
});

test('org marketplace takes a ref', () => {
  assert.equal(gen('--ref', 'v4.0.0').plugins[0].source.ref, 'v4.0.0');
});
