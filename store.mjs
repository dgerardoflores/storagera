/** @typedef {import('./browser.mjs').ObservableStorage} ObservableStorage */
/** @typedef {import('./browser.mjs').StorageStore} StorageStore */
/**
 * @param {ObservableStorage} storage
 * @param {string} key
 * @returns {StorageStore}
 */
export function createStorageStore(storage, key) {
  if (!storage || typeof storage.subscribe !== 'function') throw new TypeError('Observable storage is required.');
  key = String(key);
  return {
    getSnapshot: () => storage.getItem(key),
    getServerSnapshot: () => null,
    subscribe: listener => storage.subscribe(event => {
      if (event.key === null || event.key === key) listener();
    }),
    set: value => storage.setItem(key, value),
    remove: () => storage.removeItem(key)
  };
}
