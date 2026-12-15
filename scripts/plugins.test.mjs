// Structure of the plugins this repo publishes: which skills exist, what each plugin lists, and
// that nothing sits where Claude Code would load it into every plugin.
// Run: node --test scripts/plugins.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** A skill's SKILL.md: its frontmatter as flat `key: value` pairs (quotes stripped), and its body. */
export function readSkill(name) {
  const text = readFileSync(join(ROOT, 'skills', name, 'SKILL.md'), 'utf8');
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  const frontmatter = {};
  if (m) {
    for (const line of m[1].split('\n')) {
      const kv = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
      if (kv) frontmatter[kv[1]] = kv[2].trim().replace(/^(["'])(.*)\1$/, '$2');
    }
  }
  return { frontmatter, body: m ? text.slice(m[0].length) : text };
}

const exists = (p) => existsSync(join(ROOT, p));

test('imagine is a skill that takes arguments', () => {
  const { frontmatter, body } = readSkill('imagine');
  assert.equal(frontmatter.name, 'imagine');
  assert.ok(frontmatter['argument-hint'], 'imagine has no argument-hint');
  assert.match(body, /\$ARGUMENTS/);
  assert.equal(exists('commands/imagine.md'), false, 'commands/imagine.md is still there');
});

test('uds-design-system takes its mode as an argument', () => {
  const { frontmatter, body } = readSkill('uds-design-system');
  assert.match(frontmatter['argument-hint'] ?? '', /setup\|update\|check\|sync\|release/);
  assert.match(body, /\$ARGUMENTS/);
  assert.equal(exists('commands/design-system.md'), false, 'commands/design-system.md is still there');
});
