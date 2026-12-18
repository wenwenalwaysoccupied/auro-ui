import { execFileSync } from 'node:child_process';
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  existsSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
const root = process.cwd();
const artifacts = resolve('.artifacts');
mkdirSync(artifacts, { recursive: true });
const consumer = mkdtempSync(join(tmpdir(), 'auro-consumer-'));
const run = (args, cwd = root) =>
  execFileSync('pnpm', args, {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, CI: 'true', HUSKY: '0' },
  });
try {
  const tarballs = [];
  const commonEntries = {
    select: ['Select'],
    dropdown: ['Dropdown'],
    radio: ['Radio', 'RadioGroup'],
    checkbox: ['Checkbox', 'CheckboxGroup'],
    tree: ['Tree'],
    transfer: ['Transfer'],
    alert: ['Alert'],
    switch: ['Switch'],
    badge: ['Badge'],
    'batch-input': ['BatchInput'],
    'inline-edit': ['InlineEdit'],
    'copy-button': ['CopyButton'],
    textarea: ['Textarea'],
    segmented: ['Segmented'],
    pagination: ['Pagination'],
    breadcrumb: ['Breadcrumb'],
    collapse: ['Collapse'],
    'creatable-select': ['CreatableSelect'],
    'date-range-picker': ['DateRangePicker'],
    'file-receiver': ['FileReceiver'],
    'undo-action': ['UndoAction'],
  };
  writeFileSync(join(consumer, 'common-entries.json'), JSON.stringify(commonEntries));
  for (const pkg of ['ui', 'utils']) {
    const directory = resolve(`packages/${pkg}`);
    const manifest = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8'));
    for (const field of ['exports', 'types', 'main', 'module', 'files', 'license'])
      if (!manifest[field]) throw new Error(`Missing ${pkg} ${field}`);
    const paths = (value) =>
      typeof value === 'string' ? [value] : Object.values(value).flatMap(paths);
    for (const file of paths(manifest.exports))
      if (!existsSync(join(directory, file)))
        throw new Error(`Missing export target ${pkg}: ${file}`);
    if (manifest.private || manifest.publishConfig.access !== 'public')
      throw new Error(`Invalid public package: ${pkg}`);
    run(['--dir', directory, 'pack', '--pack-destination', artifacts]);
    const tarball = join(
      artifacts,
      `${manifest.name.replace('@', '').replace('/', '-')}-${manifest.version}.tgz`,
    );
    const files = execFileSync('tar', ['-tzf', tarball], { encoding: 'utf8' }).trim().split('\n');
    if (!files.includes('package/LICENSE') || !files.includes('package/README.md'))
      throw new Error('Missing package documentation');
    if (files.some((file) => /\/tests\/|node_modules|\.env|\/vite\.config/.test(file)))
      throw new Error('Unwanted files in package');
    tarballs.push(tarball);
  }
  writeFileSync(join(consumer, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
  run(['add', '--ignore-scripts', tarballs[1]], consumer);
  if (existsSync(join(consumer, 'node_modules/vue')))
    throw new Error('Pure utilities unexpectedly installed Vue');
  execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      "import {unique} from '@aurorz/utils'; if(unique([1,1]).length !== 1) throw new Error('Pure consumer failed');",
    ],
    { cwd: consumer, stdio: 'inherit' },
  );
  run(['add', '--ignore-scripts', tarballs[0], 'vue@^3.5.26'], consumer);
  writeFileSync(
    join(consumer, 'smoke.mjs'),
    `import assert from 'node:assert/strict';\nimport { createSSRApp } from 'vue';\nimport { renderToString } from 'vue/server-renderer';\nimport { Button, HeaderMenu } from '@aurorz/ui';\nimport { formatDate, unique } from '@aurorz/utils';\nassert.equal(formatDate(0,'yyyy-MM-dd',{utc:true}),'1970-01-01');\nassert.deepEqual(unique([1,1,2]),[1,2]);\nassert.match(await renderToString(createSSRApp(Button, {type:'primary'})), /au-button--primary/);\nassert.match(await renderToString(createSSRApp(HeaderMenu, {items:[]})), /nav/);\nawait import('@aurorz/utils/browser');\nawait import('@aurorz/utils/vue');\nconsole.log('ESM, SSR and utility subpaths passed');\n`,
  );
  execFileSync(process.execPath, ['smoke.mjs'], { cwd: consumer, stdio: 'inherit' });
  writeFileSync(
    join(consumer, 'common-smoke.mjs'),
    `
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createSSRApp } from 'vue';
import { renderToString } from 'vue/server-renderer';
import uiPlugin from '@aurorz/ui';
const require = createRequire(import.meta.url);
const entries = JSON.parse(readFileSync(new URL('./common-entries.json', import.meta.url), 'utf8'));
const props = { UndoAction: { action: () => undefined }, CreatableSelect: { create: (label) => ({value:label,label}) }, Select: { options: [{ value: 1, label: 'One' }] }, Radio: { value: 1 }, Tree: { data: [{ key: 1, label: 'One' }], checkable: true }, Transfer: { data: [{ key: 1, label: 'One' }] } };
for (const [entry, names] of Object.entries(entries)) {
  const esm = await import('@aurorz/ui/' + entry);
  const cjs = require('@aurorz/ui/' + entry);
  assert.equal(require.resolve('@aurorz/ui/' + entry + '/style.css').endsWith(entry + '.css'), true);
  for (const name of names) {
    assert(esm[name]); assert(cjs[name]);
    assert.match(await renderToString(createSSRApp(esm[name], props[name] ?? {})), /au-/);
  }
}
const installed = createSSRApp({ render: () => null }); installed.use(uiPlugin);
for (const names of Object.values(entries)) for (const name of names) assert(installed.component('Au' + name));
console.log('All new component subpaths, ESM/CJS, plugin installation and SSR passed');
`,
  );
  execFileSync(process.execPath, ['common-smoke.mjs'], { cwd: consumer, stdio: 'inherit' });
  execFileSync(
    process.execPath,
    [
      '-e',
      `const assert=require('node:assert/strict');const ui=require('@aurorz/ui');const utils=require('@aurorz/utils');assert(ui.Button);assert(ui.default.install);assert.equal(utils.lastDay(2024,2),29);assert(require('@aurorz/ui/button').Button);console.log('CJS passed')`,
    ],
    { cwd: consumer, stdio: 'inherit' },
  );
  for (const extension of ['mts', 'cts'])
    writeFileSync(
      join(consumer, `types.${extension}`),
      `import {Button, type MenuItem} from '@aurorz/ui';\nimport { HeaderMenu } from '@aurorz/ui/header-menu';\nimport { Select, type SelectValue } from '@aurorz/ui/select';\nimport { Radio, RadioGroup } from '@aurorz/ui/radio';\nimport { Checkbox, CheckboxGroup } from '@aurorz/ui/checkbox';\nimport { Tree, type TreeNode } from '@aurorz/ui/tree';\nimport { Transfer, type TransferItem } from '@aurorz/ui/transfer';\nimport { Dropdown, type DropdownItem } from '@aurorz/ui/dropdown';\nimport { Alert, type AlertType } from '@aurorz/ui/alert';\nimport { Switch } from '@aurorz/ui/switch';\nimport { BatchInput, type BatchInputResult, type BatchInputInstance } from '@aurorz/ui/batch-input';\nconst batch: BatchInputResult = { values: [], added: [], duplicates: [], overflow: [] }; const batchRef = null as BatchInputInstance | null; void [BatchInput, batch, batchRef];\nimport { InlineEdit, type InlineEditInstance, type InlineEditSave } from '@aurorz/ui/inline-edit';\nimport { CopyButton } from '@aurorz/ui/copy-button';\nimport { FileReceiver, type FileUpload, type FileReceiverItem, type FileReceiverInstance } from '@aurorz/ui/file-receiver';\nconst uploadFile: FileUpload = async (_file, {signal, onProgress}) => { void signal; onProgress(50); }; const fileItems: FileReceiverItem[] = []; const receiverRef = null as FileReceiverInstance | null; void [FileReceiver, uploadFile, fileItems, receiverRef];\nimport { UndoAction, type UndoActionRun, type UndoActionInstance } from '@aurorz/ui/undo-action';\nconst undoRun: UndoActionRun = async ({signal}) => { void signal; }; const undoRef = null as UndoActionInstance | null; void [UndoAction, undoRun, undoRef];\nimport { DateRangePicker, type DateRange, type DateRangePreset } from '@aurorz/ui/date-range-picker';\nconst dateRange: DateRange = ['2026-12-01', '2026-12-19']; const rangePreset: DateRangePreset = 'last7'; void [DateRangePicker, dateRange, rangePreset];\nimport { CreatableSelect, type CreateOption } from '@aurorz/ui/creatable-select';\nconst createOption: CreateOption = async (label, { signal }) => { void signal; return {value:label,label}; }; void [CreatableSelect, createOption];\nimport { Pagination, type PaginationChange } from '@aurorz/ui/pagination';\nimport { Breadcrumb, type BreadcrumbItem } from '@aurorz/ui/breadcrumb';\nimport { Collapse, type CollapseItem, type CollapseKey } from '@aurorz/ui/collapse';\nconst paging: PaginationChange = { page: 1, pageSize: 10 }; const crumbs: BreadcrumbItem[] = [{ key: 'home', label: 'Home' }]; const panels: CollapseItem[] = [{ key: 1, title: 'Panel' }]; const panelKeys: CollapseKey[] = [1]; void [Pagination, Breadcrumb, Collapse, paging, crumbs, panels, panelKeys];\nimport { Segmented, type SegmentedOption, type SegmentedSize } from '@aurorz/ui/segmented';\nconst segments: SegmentedOption[] = [{value: 1, label: 'One'}]; const segmentSize: SegmentedSize = 'small'; void [Segmented, segments, segmentSize];\nimport { Textarea, type TextareaInstance, type TextareaAutosize } from '@aurorz/ui/textarea';\nconst textareaRef = null as TextareaInstance | null; const autoRows: TextareaAutosize = { minRows: 2, maxRows: 6 }; void [Textarea, textareaRef, autoRows];\nconst editRef = null as InlineEditInstance | null; const saveEdit: InlineEditSave = async (_value, { signal }) => { void signal; }; void [InlineEdit, CopyButton, editRef, saveEdit];\nimport { formatDate } from '@aurorz/utils';\nimport { createStorage } from '@aurorz/utils/browser';\nimport { useMouse } from '@aurorz/utils/vue';\nconst items: MenuItem[] = [{key:'home',label:'Home'}];const selected: SelectValue = [1]; const nodes: TreeNode[] = [{key:1,label:'One'}]; const data: TransferItem[] = nodes; const actions: DropdownItem[] = [{key:'edit',label:'Edit'}]; const tone: AlertType = 'info'; void [Select,Radio,RadioGroup,Checkbox,CheckboxGroup,Tree,Transfer,Dropdown,Alert,Switch,selected,nodes,data,actions,tone];void [Button,HeaderMenu,items,formatDate,createStorage,useMouse];\n`,
    );
  execFileSync(
    process.execPath,
    [
      resolve('node_modules/typescript/bin/tsc'),
      '--noEmit',
      '--module',
      'NodeNext',
      '--moduleResolution',
      'NodeNext',
      '--target',
      'ES2022',
      '--skipLibCheck',
      'types.mts',
      'types.cts',
    ],
    { cwd: consumer, stdio: 'inherit' },
  );
  writeFileSync(
    join(consumer, 'entry.js'),
    `import { Button } from '@aurorz/ui';import '@aurorz/ui/button/style.css';export {Button};`,
  );
  const { build } = await import('vite');
  await build({
    configFile: false,
    root: consumer,
    build: {
      lib: { entry: join(consumer, 'entry.js'), formats: ['es'], fileName: 'consumer' },
      minify: false,
      rollupOptions: { external: ['vue'] },
    },
  });
  const output = readFileSync(join(consumer, 'dist/consumer.js'), 'utf8');
  if (/AuHeaderMenu|AuCarousel|createRenderer/.test(output))
    throw new Error('Tree shaking or Vue externalization failed');
  if (!readdirSync(join(consumer, 'dist')).some((name) => name.endsWith('.css')))
    throw new Error('CSS not included in consumer build');
  writeFileSync(
    join(consumer, 'entry.js'),
    Object.entries(commonEntries)
      .map(
        ([entry, names]) =>
          `import { ${names.join(', ')} } from '@aurorz/ui/${entry}';\nimport '@aurorz/ui/${entry}/style.css';\nexport { ${names.join(', ')} };`,
      )
      .join('\n'),
  );
  await build({
    configFile: false,
    root: consumer,
    build: {
      lib: { entry: join(consumer, 'entry.js'), formats: ['es'], fileName: 'common-consumer' },
      rollupOptions: { external: ['vue'] },
    },
  });
  const css = readdirSync(join(consumer, 'dist'))
    .filter((name) => name.endsWith('.css'))
    .map((name) => readFileSync(join(consumer, 'dist', name), 'utf8'))
    .join('\n');
  for (const selector of [
    '.au-select',
    '.au-dropdown-control',
    '.au-radio',
    '.au-checkbox',
    '.au-tree',
    '.au-transfer',
    '.au-alert',
    '.au-switch',
    '.au-badge',
    '.au-batch-input',
    '.au-inline-edit',
    '.au-copy-button',
    '.au-textarea',
    '.au-segmented',
    '.au-pagination',
    '.au-breadcrumb',
    '.au-collapse',
    '.au-creatable-select',
    '.au-date-range-picker',
    '.au-file-receiver',
    '.au-undo-action',
    '.au-button',
    '.au-spinner',
  ])
    if (!css.includes(selector))
      throw new Error('Missing component or dependency CSS: ' + selector);
  console.log(
    'Package checks passed: packed files, ESM/CJS, SSR, both type modes, CSS and tree shaking.',
  );
} finally {
  if (!process.env.KEEP_CONSUMER) rmSync(consumer, { recursive: true, force: true });
  else console.log(`Consumer retained: ${consumer}`);
}
