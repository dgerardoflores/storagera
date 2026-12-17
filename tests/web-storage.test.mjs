import test from 'node:test';
import assert from 'node:assert/strict';
import { createMemoryWebStorage } from '@gerardofloresdev/dom-storage/web-storage';
import { createRequire } from 'node:module';
import { namedStorageContract, storageContract } from './storage-contract.mjs';
import { createMemoryStorage } from '../browser.mjs';

const require = createRequire(import.meta.url);

test('memory Web Storage implements methods and named properties', () => {
  const storage = createMemoryWebStorage();
  assert.deepEqual(storageContract(storage), storageContract(createMemoryStorage()));
  assert.deepEqual(namedStorageContract(storage), {
    item: 'dark', property: 'dark', own: true, keys: ['theme'], descriptor: 'dark',
    length: 1, deleted: null, collisionMethod: 'function', collisionValue: 'collision'
  });
  assert.equal(Object.prototype.toString.call(storage), '[object Storage]');
  assert.throws(() => storage.getItem.call({}, 'x'), TypeError);
  assert.equal(Reflect.set(storage, 'length', 3), false);
  assert.equal(createMemoryWebStorage().length, 0);
  assert.equal(typeof require('@gerardofloresdev/dom-storage/web-storage').createMemoryWebStorage, 'function');
});
