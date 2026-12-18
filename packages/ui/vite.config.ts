import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
export default defineConfig({
  define: {
    __AURO_VERSION__: JSON.stringify(
      JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version,
    ),
  },
  build: {
    lib: {
      entry: {
        ...Object.fromEntries(
          [
            'button',
            'input',
            'space',
            'icon',
            'header-menu',
            'menu',
            'modal',
            'table',
            'query-table',
            'layout',
            'tags',
            'carousel',
            'scrollbar',
            'login',
            'verification-code',
            'select',
            'dropdown',
            'radio',
            'checkbox',
            'tree',
            'transfer',
            'alert',
            'switch',
            'badge',
            'batch-input',
            'inline-edit',
            'copy-button',
            'textarea',
            'segmented',
            'pagination',
            'breadcrumb',
            'collapse',
            'creatable-select',
            'date-range-picker',
            'file-receiver',
            'undo-action',
          ].map((name) => [name, resolve(import.meta.dirname, 'src/components', name + '.ts')]),
        ),
        ...Object.fromEntries(
          ['index', 'hooks', 'directives', 'compat'].map((name) => [
            name,
            resolve(import.meta.dirname, 'src', name + '.ts'),
          ]),
        ),
      },
      formats: ['es', 'cjs'],
      fileName: (format, name) => name + (format === 'es' ? '.js' : '.cjs'),
    },
    rollupOptions: { external: ['vue'], output: { exports: 'named' } },
    sourcemap: true,
    minify: false,
  },
});
