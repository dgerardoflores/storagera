/** @typedef {import('./browser.mjs').StorageLike} StorageLike */

/** @param {unknown} value */
function domString(value) {
  if (typeof value === 'symbol') throw new TypeError('Cannot convert a Symbol to a DOMString.');
  return String(value);
}

/** @type {WeakMap<StorageLike, StorageLike>} */
const wrappers = /*#__PURE__*/ new WeakMap();
import { linkStorage, notifyStorage } from './changes.mjs';

/**
 * @param {StorageLike} storage
 * @param {EventTarget | null | undefined} [eventTarget]
 * @returns {StorageLike}
 */
export function createObservableStorage(storage, eventTarget = globalThis.window) {
  if (!storage || !['getItem', 'setItem', 'removeItem', 'clear', 'key'].every(
    name => typeof storage[/** @type {keyof StorageLike} */ (name)] === 'function'
  )) throw new TypeError('A Storage-compatible object is required.');
  const existing = wrappers.get(storage);
  if (existing) return existing;
  /** @type {StorageLike} */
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
      if (previous !== value) notifyStorage(storage, key);
    },
    removeItem(key) {
      if (arguments.length < 1) throw new TypeError('removeItem requires a key.');
      key = domString(key);
      const previous = storage.getItem(key);
      storage.removeItem(key);
      if (previous !== null) notifyStorage(storage, key);
    },
    clear() {
      const hadItems = storage.length > 0;
      storage.clear();
      if (hadItems) notifyStorage(storage, null);
    }
  };
  wrappers.set(storage, observable);
  wrappers.set(observable, observable);
  linkStorage(observable, storage, eventTarget);
  return observable;
}


