import { useSyncExternalStore } from 'react';

/**
 * @param {import('./browser.mjs').StorageStore} store
 * @returns {readonly [string | null, (value: string) => void, () => void]}
 */
export function useStorageValue(store) {
  const value = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  return [value, store.set, store.remove];
}
