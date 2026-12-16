import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
if (!process.env.CI || process.env.GITHUB_REF !== 'refs/heads/next')
  throw new Error('Prerelease publishing is restricted to the protected next CI workflow');
const manifests = ['ui', 'utils'].map((name) =>
  JSON.parse(readFileSync(`packages/${name}/package.json`, 'utf8')),
);
if (manifests.some((item) => !item.version.includes('-')))
  throw new Error(
    'Next releases require prerelease versions. Enter Changesets prerelease mode first.',
  );
execFileSync('pnpm', ['exec', 'changeset', 'publish', '--tag', 'next'], {
  stdio: 'inherit',
  env: { ...process.env, NPM_CONFIG_PROVENANCE: 'true' },
});
