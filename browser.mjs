// Browser-safe entry point. Browser globals are accessed only when requested.
/** @typedef {import('./browser.mjs').StorageLike} StorageLike */
/** @typedef {import('./browser.mjs').ObservableStorage} ObservableStorage */
/** @typedef {import('./browser.mjs').StorageChange} StorageChange */
/** @typedef {import('./browser.mjs').StorageStore} StorageStore */

/** @param {unknown} value */
function domString(value) {
  if (typeof value === 'symbol') throw new TypeError('Cannot convert a Symbol to a DOMString.');
  return String(value);
}

/** @type {WeakMap<StorageLike, ObservableStorage>} */
const wrappers = /*#__PURE__*/ new WeakMap();

/**
 * @param {StorageLike} storage
 * @param {EventTarget | null | undefined} [eventTarget]
 * @returns {ObservableStorage}
 */
export function createObservableStorage(storage, eventTarget = globalThis.window) {
  if (!storage || !['getItem', 'setItem', 'removeItem', 'clear', 'key'].every(
    name => typeof storage[/** @type {keyof StorageLike} */ (name)] === 'function'
  )) throw new TypeError('A Storage-compatible object is required.');
  const existing = wrappers.get(storage);
  if (existing) return existing;
  /** @type {Set<(event: StorageChange) => void>} */
  const listeners = new Set();
  /** @param {string | null} key */
  function emit(key) {
    for (const listener of [...listeners]) {
      try { listener({ key }); } catch { /* Keep other subscribers informed. */ }
    }
  }
  /** @param {Event} event */
  function onStorage(event) {
    const change = /** @type {StorageEvent} */ (event);
    if (change.storageArea === storage) emit(change.key);
  }
  /** @type {ObservableStorage} */
  const observable = {
    get length() { return storage.length; },
    key(index) {
      if (arguments.length < 1) throw new TypeError('key requires an index.');
      return storage.key(index);
    },
    getItem(key) {
      if (arguments.length < 1) throw new TypeError('getItem requires a key.');
      return storage.getItem(domString(key));
    },
    setItem(key, value) {
      if (arguments.length < 2) throw new TypeError('setItem requires a key and value.');
      key = domString(key);
      value = domString(value);
      const previous = storage.getItem(key);
      storage.setItem(key, value);
      if (previous !== value) emit(key);
    },
    removeItem(key) {
      if (arguments.length < 1) throw new TypeError('removeItem requires a key.');
      key = domString(key);
      const previous = storage.getItem(key);
      storage.removeItem(key);
      if (previous !== null) emit(key);
    },
    clear() {
      const hadItems = storage.length > 0;
      storage.clear();
      if (hadItems) emit(null);
    },
    subscribe(listener) {
      if (typeof listener !== 'function') throw new TypeError('A listener is required.');
      const callback = /** @param {StorageChange} event */ event => listener(event);
      if (!listeners.size) eventTarget?.addEventListener('storage', onStorage);
      listeners.add(callback);
      return () => {
        listeners.delete(callback);
        if (!listeners.size) eventTarget?.removeEventListener('storage', onStorage);
      };
    }
  };
  wrappers.set(storage, observable);
  wrappers.set(observable, observable);
  return observable;
}

/** @returns {ObservableStorage} */
export function createMemoryStorage() {
  /** @type {Map<string, string>} */
  const data = new Map();
  return createObservableStorage({
    get length() { return data.size; },
    key(index) { return [...data.keys()][+index >>> 0] ?? null; },
    getItem(key) { return data.get(String(key)) ?? null; },
    setItem(key, value) { data.set(String(key), String(value)); },
    removeItem(key) { data.delete(String(key)); },
    clear() { data.clear(); }
  }, null);
}

import { getNativeBrowserStorage } from './native.mjs';
export { getNativeBrowserStorage };
export { createStorageStore } from './store.mjs';

/**
 * @param {'localStorage' | 'sessionStorage'} [kind]
 * @returns {ObservableStorage}
 */
export function getBrowserStorage(kind = 'localStorage') {
  return createObservableStorage(getNativeBrowserStorage(kind), globalThis.window);
}

/**
 * Browser equivalent for consumers using the constructor form.
 * @param {'localStorage' | 'sessionStorage' | null} [kind]
 * @returns {ObservableStorage}
 */
function BrowserStorage(kind = 'localStorage') {
  return kind === null ? createMemoryStorage() : getBrowserStorage(kind);
}
export default /*#__PURE__*/ Object.assign(BrowserStorage, { create: BrowserStorage });
