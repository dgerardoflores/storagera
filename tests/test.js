// Legacy API regression test. Use a temporary directory so no project data is overwritten.
const test = require('node:test');
const assert = require('node:assert/strict');
const { mkdtemp, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const Storage = require('../');

test('legacy JSON and strict modes', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'dom-storage-legacy-'));
  try {
    const path = join(directory, 'db.json');
    const storage = new Storage(path);
    storage.setItem('object', { value: 1 });
    assert.deepEqual(storage.getItem('object'), { value: 1 });
    await Storage.flushStorage(storage);
    assert.deepEqual(new Storage(path).getItem('object'), { value: 1 });
    const strict = new Storage(null, { strict: true });
    strict.setItem('number', 42);
    assert.equal(strict.getItem('number'), '42');
  } finally { await rm(directory, { recursive: true, force: true }); }
});
