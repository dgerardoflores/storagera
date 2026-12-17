// Browser-safe entry point. Browser globals are accessed only when requested.
/** @typedef {import('./browser.mjs').StorageLike} StorageLike */
import { createObservableStorage } from './observable.mjs';
export { createObservableStorage } from './observable.mjs';
export { subscribeStorage } from './changes.mjs';

/** @returns {StorageLike} */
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
 * @returns {StorageLike}
 */
export function getBrowserStorage(kind = 'localStorage') {
  return getNativeBrowserStorage(kind);
}

/**
 * Browser equivalent for consumers using the constructor form.
 * @param {'localStorage' | 'sessionStorage' | null} [kind]
 * @returns {StorageLike}
 */
function BrowserStorage(kind = 'localStorage') {
  return kind === null ? createMemoryStorage() : getBrowserStorage(kind);
}
export default /*#__PURE__*/ Object.assign(BrowserStorage, { create: BrowserStorage });
