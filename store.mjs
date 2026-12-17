import { isStorageWrapper, notifyStorage, subscribeStorage } from './changes.mjs';
/** @typedef {import('./browser.mjs').StorageLike} StorageLike */
/** @typedef {import('./browser.mjs').StorageStore} StorageStore */
/**
 * @param {StorageLike} storage
 * @param {string} key
 * @returns {StorageStore}
 */
export function createStorageStore(storage, key) {
  if (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function' ||
      typeof storage.removeItem !== 'function') throw new TypeError('A Storage-compatible object is required.');
  const wrapped = isStorageWrapper(storage);
  key = String(key);
  return {
    getSnapshot: () => storage.getItem(key),
    getServerSnapshot: () => null,
    subscribe: listener => subscribeStorage(storage, event => {
      if (event.key === null || event.key === key) listener();
    }),
    set: value => {
      const previous = storage.getItem(key);
      storage.setItem(key, value);
      if (!wrapped && previous !== String(value)) notifyStorage(storage, key);
    },
    remove: () => {
      const previous = storage.getItem(key);
      storage.removeItem(key);
      if (!wrapped && previous !== null) notifyStorage(storage, key);
    }
  };
}
