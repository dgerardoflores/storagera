import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

test('CommonJS consumers can load browser, React and Vue entries', () => {
  const { createMemoryStorage, createStorageStore } = require('@gerardofloresdev/dom-storage/browser');
  const storage = createMemoryStorage();
  const store = createStorageStore(storage, 'theme');
  store.set('dark');
  assert.equal(store.getSnapshot(), 'dark');
  assert.equal(typeof require('@gerardofloresdev/dom-storage/react').useStorageValue, 'function');
  assert.equal(typeof require('@gerardofloresdev/dom-storage/vue').useStorageValue, 'function');
  assert.equal(typeof require('@gerardofloresdev/dom-storage'), 'function');
});

test('Angular remains available through dynamic import from CommonJS', async () => {
  await import('@angular/compiler');
  const { createStorageSignal } = await import('@gerardofloresdev/dom-storage/angular');
  const { createMemoryStorage, createStorageStore } = require('@gerardofloresdev/dom-storage/browser');
  const state = createStorageSignal(createStorageStore(createMemoryStorage(), 'theme'));
  state.set('dark');
  assert.equal(state.value(), 'dark');
  state.dispose();
});
