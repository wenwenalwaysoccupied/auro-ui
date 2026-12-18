import { readFileSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as ui from '../src/index';
import { componentCatalog } from '../../../apps/docs/src/examples/catalog';
import { componentExamples } from '../../../apps/docs/src/examples/component-examples';

const manifest = (path: string) => JSON.parse(readFileSync(path, 'utf8'));

describe('documentation examples and developer site', () => {
  it('removes the retired screen navigation from all public entries', () => {
    expect(ui).not.toHaveProperty('ScreenHeaderMenu');
    expect(manifest('packages/ui/package.json').exports).not.toHaveProperty('./screen-header-menu');
    expect(existsSync('packages/ui/src/components/screen-header-menu.ts')).toBe(false);
  });

  it('keeps documentation and the private developer site as separate applications', () => {
    const docs = manifest('apps/docs/package.json');
    const site = manifest('apps/site/package.json');
    expect(docs.private).toBe(true);
    expect(docs.scripts.build).toBe('vite build');
    expect(site.private).toBe(true);
    expect(Object.keys(site.scripts)).toEqual(['dev']);
    const root = manifest('package.json');
    expect(root.private).toBe(true);
    expect(root.scripts.dev).toBe('pnpm dev:docs');
    expect(root.scripts['dev:docs']).toContain('@auro/docs');
    expect(root.scripts['dev:site']).toContain('@auro/site');
    expect(readFileSync('apps/docs/vite.config.ts', 'utf8')).toContain('port: 5173');
    expect(readFileSync('apps/site/vite.config.ts', 'utf8')).toContain('port: 5174');
  });

  it('restores all documented examples with the exact source displayed to consumers', () => {
    expect(componentCatalog).toHaveLength(36);
    expect(Object.keys(componentExamples).sort()).toEqual(
      componentCatalog.map((item) => item.name).sort(),
    );
    expect(Object.values(componentExamples).flat()).toHaveLength(112);
    for (const example of Object.values(componentExamples).flat()) {
      expect(example.component).toBeTruthy();
      expect(example.code).toBe(readFileSync(example.file, 'utf8'));
      expect(example.code).toContain("from '@aurorz/ui'");
    }
  });
});
