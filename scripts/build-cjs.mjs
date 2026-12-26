import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { transform } from 'esbuild';
const root = new URL('../', import.meta.url);
const check = process.argv.includes('--check');
if (!check) await mkdir(new URL('cjs/', root), { recursive: true });
async function output(path, text) {
  const file = new URL(path, root);
  if (check) {
    if (await readFile(file, 'utf8') !== text) throw new Error('Rebuild required: ' + path);
  } else await writeFile(file, text);
}
for (const name of ['reactive', 'react', 'vue']) {
  const source = await readFile(new URL(name + '.mjs', root), 'utf8');
  const result = await transform(source, { loader: 'js', format: 'cjs', target: 'es2020', legalComments: 'none' });
  await output('cjs/' + name + '.cjs', result.code);
  const types = await readFile(new URL(name + '.d.mts', root), 'utf8');
  await output(name + '.d.cts', types.replaceAll('./reactive.mjs', './reactive.cjs'));
}
