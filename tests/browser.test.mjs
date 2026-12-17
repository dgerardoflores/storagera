import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import BrowserStorage, {
  createMemoryStorage, createObservableStorage, subscribeStorage, createStorageStore, getBrowserStorage
} from '../browser.mjs';

test('legacy CommonJS constructor remains available', () => {
  const Storage = createRequire(import.meta.url)('../lib/index.js');
  const storage = new Storage(null, { strict: false });
  storage.setItem('a', 1);
  assert.equal(storage.getItem('a'), 1);
});

test('memory storage follows string Storage semantics', () => {
  const storage = createMemoryStorage();
  storage.setItem('__proto__', { a: 1 });
  storage.setItem('a', undefined);
  assert.equal(storage.getItem('__proto__'), '[object Object]');
  assert.equal(storage.getItem('a'), 'undefined');
  assert.equal(storage.getItem('missing'), null);
  assert.equal(storage.key(9), null);
  assert.equal(storage.length, 2);
  storage.clear();
  assert.equal(storage.length, 0);
  assert.equal(new BrowserStorage(null).length, 0);
  assert.throws(() => getBrowserStorage(), /SSR/);
});

test('stores notify only relevant changes and unsubscribe', () => {
  const storage = createMemoryStorage();
  const store = createStorageStore(storage, 'a');
  const snapshots = [];
  const unsubscribe = store.subscribe(() => snapshots.push(store.getSnapshot()));
  storage.setItem('b', 'other');
  store.set('one');
  store.set('one');
  store.remove();
  store.set('two');
  storage.clear();
  unsubscribe();
  store.set('three');
  assert.deepEqual(snapshots, ['one', null, 'two', null]);
});

test('forwards storage events from the matching area only', () => {
  const area = { length: 0, key: () => null, getItem: () => null,
    setItem() {}, removeItem() {}, clear() {} };
  const target = new EventTarget();
  const observable = createObservableStorage(area, target);
  assert.equal(createObservableStorage(area, target), observable);
  const changes = [];
  const unsubscribe = subscribeStorage(observable, event => changes.push(event.key));
  function dispatch(storageArea, key) {
    const event = new Event('storage');
    Object.assign(event, { storageArea, key });
    target.dispatchEvent(event);
  }
  dispatch({}, 'a');
  dispatch(area, 'a');
  dispatch(area, null);
  unsubscribe();
  dispatch(area, 'b');
  assert.deepEqual(changes, ['a', null]);
});

test('failed writes do not notify subscribers', () => {
  const area = { length: 0, key: () => null, getItem: () => null,
    setItem() { throw new Error('quota'); }, removeItem() {}, clear() {} };
  const storage = createObservableStorage(area, null);
  let calls = 0;
  subscribeStorage(storage, () => calls++);
  assert.throws(() => storage.setItem('a', 'b'), /quota/);
  assert.equal(calls, 0);
});
