import { readFile } from 'node:fs/promises';
import { appendFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const repository = process.env.GITHUB_REPOSITORY;
const url = pkg.repository?.url?.replace(/^git\+/, '').replace(/\.git$/, '');
if (!repository || url?.toLowerCase() !== ('https://github.com/' + repository).toLowerCase() ||
    process.env.GITHUB_REF !== 'refs/heads/main' || pkg.private) {
  throw new Error('Release requires main and a matching public GitHub repository URL.');
}
if (process.argv.includes('--registry')) {
  const result = spawnSync('pnpm', ['view', pkg.name + '@' + pkg.version, 'version', '--json'], { encoding: 'utf8' });
  if (result.error) throw result.error;
  let publish;
  if (result.status === 0) {
    if (JSON.parse(result.stdout) !== pkg.version) throw new Error('Unexpected registry response.');
    publish = false;
  } else {
    let response;
    try { response = JSON.parse(result.stdout); } catch {}
    if (!['ERR_PNPM_PACKAGE_NOT_FOUND', 'ERR_PNPM_FETCH_404'].includes(response?.error?.code)) throw new Error('Could not verify npm version: ' + result.stderr);
    publish = true;
  }
  if (!process.env.GITHUB_OUTPUT) throw new Error('Missing GITHUB_OUTPUT.');
  await appendFile(process.env.GITHUB_OUTPUT, 'publish=' + publish + '\n');
  console.log(publish ? 'Version ready for publication.' : 'Version already published. Skipping.');
}
