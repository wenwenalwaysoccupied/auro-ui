import { fileURLToPath } from 'node:url';
const source = (path: string) => fileURLToPath(new URL(path, import.meta.url));
export const sourceAliases = [
  { find: '@aurorz/ui/style.css', replacement: source('../packages/ui/src/styles/style.css') },
  { find: '@aurorz/ui/reset.css', replacement: source('../packages/ui/src/styles/reset.css') },
  { find: /^@aurorz\/ui\/(.+)$/, replacement: source('../packages/ui/src/') + '$1.ts' },
  { find: '@aurorz/ui', replacement: source('../packages/ui/src/index.ts') },
  { find: /^@aurorz\/utils\/(.+)$/, replacement: source('../packages/utils/src/') + '$1.ts' },
  { find: '@aurorz/utils', replacement: source('../packages/utils/src/index.ts') },
];
