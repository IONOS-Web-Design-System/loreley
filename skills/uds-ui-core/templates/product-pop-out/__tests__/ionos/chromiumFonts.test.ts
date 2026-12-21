import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { APP_FRAME_FACES, appFrameFontsMissing } from './chromium';

// Task 6g fix round 1 (review: CI's OVERPASS_DIR held only Overpass, so the Open Sans / Overpass Mono checks would measure
// a fallback face): the app-frame Chromium checks need the render workspace's UI faces too. Missing, they skip locally
// and fail under CI (the workflow installs them, pinned, from @fontsource).
describe('the app-frame checks\' faces', () => {
  const dirs: string[] = [];
  afterEach(() => { for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true }); });
  const dir = (files: string[]) => {
    const d = mkdtempSync(join(tmpdir(), 'faces-'));
    dirs.push(d);
    for (const f of files) writeFileSync(join(d, f), '');
    return d;
  };

  it('names Open Sans 400 / 600 and Overpass Mono 400 by the render workspace\'s file names', () => {
    expect([...APP_FRAME_FACES].sort()).toEqual(['OpenSans-Regular.woff2', 'OpenSans-SemiBold.woff2', 'OverpassMono-Regular.woff2']);
  });

  it('reports each missing face; none when all are there', () => {
    expect(appFrameFontsMissing(dir(['OpenSans-Regular.woff2']))).toEqual(['OpenSans-SemiBold.woff2', 'OverpassMono-Regular.woff2']);
    expect(appFrameFontsMissing(dir([...APP_FRAME_FACES]))).toEqual([]);
    expect(appFrameFontsMissing(undefined)).toEqual([...APP_FRAME_FACES]);
  });
});
