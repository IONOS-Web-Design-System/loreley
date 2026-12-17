import { execFileSync } from 'child_process';
import { readdirSync, readFileSync, statSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';
import { describe, expect, it } from 'vitest';

// The IONOS large-format rule is gone (large illustrations are back on the product-frame rules), but stored prod runs
// import MomentLayout, and market re-renders and the Figma export rebuild a run's workspace from the CURRENT templates.
// So the templates stay, and a stored composition must keep typechecking against them.
const HERE = dirname(fileURLToPath(import.meta.url));
const TEMPLATES_ROOT = resolve(HERE, '../../..'); // skills/uds-ui-core/templates
const SKILLS = resolve(TEMPLATES_ROOT, '../..');

function ruleFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return ruleFiles(p);
    return p.includes('/rules/') && p.endsWith('.md') ? [p] : [];
  });
}

describe('IONOS large reset: the templates outlive the rule', () => {
  it('a stored IONOS large composition that imports MomentLayout still typechecks', () => {
    const tsc = join(TEMPLATES_ROOT, 'node_modules/typescript/bin/tsc');
    let out = '';
    try {
      execFileSync('node', [tsc, '--noEmit', '-p', join(TEMPLATES_ROOT, 'stored-fixtures/tsconfig.json')], { encoding: 'utf8', cwd: TEMPLATES_ROOT });
    } catch (e) {
      out = String((e as { stdout?: string }).stdout ?? e);
    }
    expect(out).toBe('');
    expect(readFileSync(join(TEMPLATES_ROOT, 'stored-fixtures/storedLargeComposition.tsx'), 'utf8')).toContain('MomentLayout');
  }, 60_000);

  it('no rule file references MomentLayout', () => {
    const hits = ruleFiles(SKILLS).filter((f) => readFileSync(f, 'utf8').includes('MomentLayout'));
    expect(hits).toEqual([]);
  });
});
