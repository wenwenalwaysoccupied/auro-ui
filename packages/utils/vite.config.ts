import { defineConfig } from 'vite';
import { resolve } from 'node:path';
export default defineConfig({
  build: {
    lib: {
      entry: Object.fromEntries(
        ['index', 'browser', 'vue', 'compat'].map((name) => [
          name,
          resolve(import.meta.dirname, 'src', name + '.ts'),
        ]),
      ),
      formats: ['es', 'cjs'],
      fileName: (format, name) => name + (format === 'es' ? '.js' : '.cjs'),
    },
    rollupOptions: { external: ['vue'], output: { exports: 'named' } },
    sourcemap: true,
    minify: false,
  },
});
