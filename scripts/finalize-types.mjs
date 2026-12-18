import { readdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
const walk = (dir) => {
  for (const file of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, file.name);
    if (file.isDirectory()) walk(path);
    else if (file.name.endsWith('.d.ts'))
      writeFileSync(
        path.replace(/\.d\.ts$/, '.d.cts'),
        readFileSync(path, 'utf8').replace(/(from |import\()(['"])([^'"]+)\.js\2/g, '$1$2$3.cjs$2'),
      );
  }
};
walk('dist');
if (process.argv[2] === 'ui') {
  copyFileSync('src/styles/style.css', 'dist/style.css');
  copyFileSync('src/styles/reset.css', 'dist/reset.css');
}
if (process.argv[2] === 'ui') {
  const { mkdirSync } = await import('node:fs');
  mkdirSync('dist/styles', { recursive: true });
  const parts = readFileSync('src/styles/style.css', 'utf8').split(
    /\/\* @component ([a-z-]+) \*\//,
  );
  const sections = new Map();
  for (let i = 1; i < parts.length; i += 2) sections.set(parts[i], parts[i + 1]);
  writeFileSync('dist/styles/tokens.css', sections.get('tokens'));
  const dependencies = {
    'batch-input': ['icon'],
    'inline-edit': ['icon'],
    'copy-button': ['icon'],
    segmented: ['icon'],
    pagination: ['icon'],
    breadcrumb: ['icon'],
    collapse: ['icon'],
    'creatable-select': ['icon'],
    'date-range-picker': ['icon'],
    'file-receiver': ['icon'],
    'undo-action': ['icon'],
    modal: ['button'],
    tree: ['checkbox'],
    transfer: ['checkbox', 'button'],
    'query-table': ['button', 'input', 'table'],
    login: ['button', 'input'],
  };
  for (const name of [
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
  ]) {
    const imports = ['tokens', ...(dependencies[name] ?? [])]
      .map((dep) => `@import './${dep}.css';`)
      .join('\n');
    writeFileSync(`dist/styles/${name}.css`, imports + '\n' + (sections.get(name) ?? ''));
  }
}
