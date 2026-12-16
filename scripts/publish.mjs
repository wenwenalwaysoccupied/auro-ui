import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
if (!process.env.CI || process.env.GITHUB_REF !== 'refs/heads/master')
  throw new Error('Publishing is restricted to the protected master CI workflow');
const manifests = ['ui', 'utils'].map((name) =>
  JSON.parse(readFileSync(`packages/${name}/package.json`, 'utf8')),
);
if (manifests.some((item) => item.version.includes('-')))
  throw new Error('Prerelease versions must use the next workflow');
execFileSync('pnpm', ['exec', 'changeset', 'publish'], {
  stdio: 'inherit',
  env: { ...process.env, NPM_CONFIG_PROVENANCE: 'true' },
});
