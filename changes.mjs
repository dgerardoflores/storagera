/** @typedef {import('./browser.mjs').StorageLike} StorageLike */
/** @typedef {import('./browser.mjs').StorageChange} StorageChange */

/** @type {WeakMap<StorageLike, StorageLike>} */
const aliases = /*#__PURE__*/ new WeakMap();
/** @type {WeakMap<StorageLike, EventTarget | null | undefined>} */
const targets = /*#__PURE__*/ new WeakMap();
/** @type {WeakMap<StorageLike, Set<(event: StorageChange) => void>>} */
const listeners = /*#__PURE__*/ new WeakMap();

/** @param {StorageLike} wrapper @param {StorageLike} storage @param {EventTarget | null | undefined} target */
export function linkStorage(wrapper, storage, target) {
  aliases.set(wrapper, storage);
  targets.set(storage, target);
}

/** @param {StorageLike} storage */
export function isStorageWrapper(storage) {
  return aliases.has(storage);
}

/** @param {StorageLike} storage @param {string | null} key */
export function notifyStorage(storage, key) {
  const area = aliases.get(storage) ?? storage;
  for (const listener of [...(listeners.get(area) ?? [])]) {
    try { listener({ key }); } catch { /* Keep other subscribers informed. */ }
  }
}

/** @param {StorageLike} storage @param {(event: StorageChange) => void} listener */
export function subscribeStorage(storage, listener) {
  if (!storage || typeof listener !== 'function') throw new TypeError('Storage and listener are required.');
  const area = aliases.get(storage) ?? storage;
  const target = targets.has(area) ? targets.get(area) : globalThis.window;
  let group = listeners.get(area);
  if (!group) { group = new Set(); listeners.set(area, group); }
  const current = group;
  const callback = /** @param {StorageChange} event */ event => listener(event);
  /** @param {Event} event */
  function onStorage(event) {
    const change = /** @type {StorageEvent} */ (event);
    if (change.storageArea === area) callback({ key: change.key });
  }
  target?.addEventListener('storage', onStorage);
  current.add(callback);
  return () => {
    current.delete(callback);
    target?.removeEventListener('storage', onStorage);
  };
}
