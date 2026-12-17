import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryStorage } from '../browser.mjs';
import { storageContract } from './storage-contract.mjs';

test('Storage method contract covers conversions, required arguments and mutations', () => {
  assert.deepEqual(storageContract(createMemoryStorage()), {
    emptyLength: 0, missing: null, emptyKey: null,
    getNoArgs: 'TypeError', setNoArgs: 'TypeError', setOneArg: 'TypeError',
    removeNoArgs: 'TypeError', keyNoArgs: 'TypeError', symbolKey: 'TypeError',
    symbolValue: 'TypeError', number: '42', nullValue: 'null',
    undefinedValue: 'undefined', length: 3, first: true, wrappedIndex: true, keys: 'a,b,c',
    outOfRange: null, bigintIndex: 'TypeError', updated: 'updated',
    removed: null, afterRemove: 2, afterClear: 0
  });
});

test('storage instances expose no library-specific methods', async () => {
  const { createRequire } = await import('node:module');
  const { createObservableStorage } = await import('../browser.mjs');
  const { createMemoryWebStorage } = await import('../web-storage.mjs');
  const Storage = createRequire(import.meta.url)('../lib/index.js');
  const instances = [
    createMemoryStorage(),
    createObservableStorage(createMemoryWebStorage(), null),
    createMemoryWebStorage(),
    new Storage(null, { strict: true })
  ];
  for (const storage of instances) {
    for (const name of ['getItem', 'setItem', 'removeItem', 'key', 'clear']) {
      assert.equal(typeof storage[name], 'function');
    }
    assert.equal(typeof storage.length, 'number');
    for (const name of ['subscribe', 'flush', '___save___']) {
      assert.equal(name in storage, false, name);
    }
  }
});
