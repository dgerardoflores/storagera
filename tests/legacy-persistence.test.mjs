import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const Storage = createRequire(import.meta.url)('../lib/index.js');

async function waitForFile(path, expected) {
  for (let attempt = 0; attempt < 200; attempt++) {
    try {
      const data = JSON.parse(await readFile(path, 'utf8'));
      if (JSON.stringify(data) === JSON.stringify(expected)) return;
    } catch { /* The asynchronous write may still be in progress. */ }
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  assert.fail('The file was not updated.');
}

test('legacy clear persists an empty file', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'dom-storage-test-'));
  const path = join(dir, 'db.json');
  try {
    const storage = new Storage(path, { strict: true });
    storage.setItem('theme', 'dark');
    await waitForFile(path, { theme: 'dark' });
    storage.clear();
    await waitForFile(path, {});
    assert.equal(new Storage(path).getItem('theme'), null);
  } finally { await rm(dir, { recursive: true, force: true }); }
});
