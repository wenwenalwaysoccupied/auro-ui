import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const args = process.argv.slice(2);
const head = spawnSync('git', ['rev-parse', '--verify', 'HEAD'], { stdio: 'ignore' });

if (head.status !== 0 && !args.includes('--dry-run')) {
  const staged = spawnSync('git', ['diff', '--cached', '--quiet', '--exit-code'], {
    stdio: 'inherit',
  });
  if (staged.status === 0) {
    console.error('没有暂存的文件，请先执行 git add .');
    process.exit(1);
  }
  if (staged.status !== 1) process.exit(staged.status ?? 1);
  // git-cz 4.9 compares staged files with HEAD, which does not exist before the first commit.
  // We have checked for staged changes; this flag skips that upstream comparison only.
  if (!args.includes('--allow-empty')) args.push('--allow-empty');
}

const result = spawnSync(process.execPath, [require.resolve('git-cz/bin/git-cz.js'), ...args], {
  stdio: 'inherit',
});
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
