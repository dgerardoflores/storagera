import { getCurrentScope, onScopeDispose, readonly, shallowRef } from 'vue';

/** @param {import('./browser.mjs').StorageStore} store */
export function useStorageValue(store) {
  const value = shallowRef(store.getSnapshot());
  const unsubscribe = store.subscribe(() => { value.value = store.getSnapshot(); });
  if (getCurrentScope()) onScopeDispose(unsubscribe);
  return { value: readonly(value), set: store.set, remove: store.remove, dispose: unsubscribe };
}
