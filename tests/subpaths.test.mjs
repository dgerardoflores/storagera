import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as browser from '@gerardofloresdev/storagera/browser';
import { getNativeBrowserStorage } from '@gerardofloresdev/storagera/native';
import { createStorageStore } from '@gerardofloresdev/storagera/store';

const require = createRequire(import.meta.url);

test('small ESM and CommonJS subpaths preserve the browser API', () => {
  assert.equal(getNativeBrowserStorage, browser.getNativeBrowserStorage);
  assert.equal(createStorageStore, browser.createStorageStore);
  assert.equal(typeof require('@gerardofloresdev/storagera/native').getNativeBrowserStorage, 'function');
  const cjsStore = require('@gerardofloresdev/storagera/store').createStorageStore;
  const store = cjsStore(browser.createMemoryStorage(), 'theme');
  store.set('dark');
  assert.equal(store.getSnapshot(), 'dark');
});
