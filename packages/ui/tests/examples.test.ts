import { readFileSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as ui from '../src/index';

describe('local component verification examples', () => {
  it('removes the retired screen navigation from all public entries', () => {
    expect(ui).not.toHaveProperty('ScreenHeaderMenu');
    const manifest = JSON.parse(readFileSync('packages/ui/package.json', 'utf8'));
    expect(manifest.exports).not.toHaveProperty('./screen-header-menu');
    expect(existsSync('packages/ui/src/components/screen-header-menu.ts')).toBe(false);
  });
  it('keeps a single local development application without a deployment', () => {
    expect(existsSync('apps/docs')).toBe(false);
    expect(existsSync('.github/workflows/deploy.yml')).toBe(false);
    const manifest = JSON.parse(readFileSync('apps/site/package.json', 'utf8'));
    expect(manifest.private).toBe(true);
    expect(Object.keys(manifest.scripts)).toEqual(['dev']);
    const root = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(root.scripts['dev:docs']).toBeUndefined();
    expect(root.scripts.check).not.toContain('@auro/docs');
  });
});
