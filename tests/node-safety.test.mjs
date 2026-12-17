import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp, readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const Storage = createRequire(import.meta.url)('../lib/index.js');

test('reserved keys cannot overwrite methods or change the prototype', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'storage-safety-'));
  const path = join(dir, 'db.json');
  try {
    const storage = new Storage(path);
    const prototype = Object.getPrototypeOf(storage);
    for (const key of ['__proto__', 'getItem', 'setItem', 'length', '___save___', 'hasOwnProperty']) {
      storage.setItem(key, { key });
      assert.deepEqual(storage.getItem(key), { key });
    }
    assert.equal(Object.getPrototypeOf(storage), prototype);
    assert.equal(typeof storage.getItem, 'function');
    await Storage.flushStorage(storage);
    const reopened = new Storage(path);
    assert.deepEqual(reopened.getItem('__proto__'), { key: '__proto__' });
    assert.equal(reopened.length, 6);
    assert.deepEqual(await readdir(dir), ['db.json']);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('corrupt files are preserved and write failures are observable', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'storage-errors-'));
  const path = join(dir, 'db.json');
  try {
    await writeFile(path, '{broken');
    assert.throws(() => new Storage(path), SyntaxError);
    assert.equal(await readFile(path, 'utf8'), '{broken');
    const failing = new Storage(join(dir, 'missing', 'db.json'));
    failing.setItem('a', 'value');
    await assert.rejects(Storage.flushStorage(failing), { code: 'ENOENT' });
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('flush waits for the latest changes and persists clear', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'storage-flush-'));
  const path = join(dir, 'db.json');
  try {
    const storage = new Storage(path, { strict: true });
    storage.setItem('a', '1');
    storage.setItem('b', '2');
    await Storage.flushStorage(storage);
    storage.clear();
    await Storage.flushStorage(storage);
    assert.deepEqual(JSON.parse(await readFile(path, 'utf8')), {});
  } finally { await rm(dir, { recursive: true, force: true }); }
});
