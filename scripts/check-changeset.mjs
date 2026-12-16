import { execFileSync } from 'node:child_process';
const base = process.env.CHANGESET_BASE || 'origin/master';
const files = execFileSync('git', ['diff', '--name-only', `${base}...HEAD`], { encoding: 'utf8' })
  .trim()
  .split('\n');
const changed = files.some((file) => /^packages\/(ui|utils)\/(src\/|package\.json)/.test(file));
const records = files.filter(
  (file) => /^\.changeset\/.+\.md$/.test(file) && !file.endsWith('/README.md'),
);
const versionOnly = files.some((file) => /packages\/(ui|utils)\/CHANGELOG\.md/.test(file));
if (changed && !records.length && !versionOnly)
  throw new Error('Public package changes require a Changeset. Run pnpm changeset.');
console.log(
  changed ? 'Release intent is recorded.' : 'No public package changes; Changeset is optional.',
);
