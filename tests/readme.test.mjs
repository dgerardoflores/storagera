import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const base = new URL('../', import.meta.url);
const repo = 'https://github.com/dgerardoflores/storagera/blob/main/';

test('both README versions link to existing repository files', async () => {
  for (const name of ['README.md', 'README.es.md']) {
    const text = await readFile(new URL(name, base), 'utf8');
    const paths = [...text.matchAll(/https:\/\/github\.com\/dgerardoflores\/storagera\/blob\/main\/([^\s)"#]+)/g)]
      .map(match => decodeURIComponent(match[1]));
    assert.ok(paths.length > 0, name);
    for (const path of new Set(paths)) {
      assert.ok(!path.includes('..'));
      await assert.doesNotReject(access(new URL(path, base)), name + ': ' + repo + path);
    }
    assert.doesNotMatch(text, /127\.0\.0\.1|localhost:\d+/);
  }
});

test('README language navigation is reciprocal', async () => {
  assert.ok((await readFile(new URL('README.md', base), 'utf8')).includes(repo + 'README.es.md'));
  assert.ok((await readFile(new URL('README.es.md', base), 'utf8')).includes(repo + 'README.md'));
});
