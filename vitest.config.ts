import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';
import { sourceAliases } from './configs/aliases';
export default defineConfig({
  plugins: [vue()],
  resolve: { alias: sourceAliases },
  test: {
    include: ['packages/**/*.test.ts'],
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      include: [
        'packages/utils/src/core/**/*.ts',
        'packages/ui/src/components/{button,input,header-menu,menu,modal,carousel,table,query-table,select,dropdown,radio,checkbox,tree,transfer,alert,switch,batch-input,inline-edit,copy-button,textarea,segmented,pagination,breadcrumb,collapse,creatable-select,date-range-picker,file-receiver,undo-action}.ts',
        'packages/ui/src/internal/**/*.ts',
      ],
      reporter: ['text', 'html', 'json-summary'],
      thresholds: { statements: 80, functions: 80, lines: 80, branches: 70 },
    },
  },
});
