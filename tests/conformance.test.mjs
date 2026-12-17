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
