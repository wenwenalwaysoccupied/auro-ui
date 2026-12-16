import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
if (!process.env.CI && existsSync('.git'))
  execFileSync('pnpm', ['exec', 'husky'], { stdio: 'inherit' });
