import { DestroyRef, inject, signal } from '@angular/core';

/**
 * @param {import('./browser.mjs').StorageStore} store
 * @param {DestroyRef} [destroyRef]
 */
export function createStorageSignal(store, destroyRef) {
  const value = signal(store.getSnapshot());
  const unsubscribe = store.subscribe(() => value.set(store.getSnapshot()));
  const unregister = destroyRef?.onDestroy(unsubscribe);
  return {
    value: value.asReadonly(), set: store.set, remove: store.remove,
    dispose() { unregister?.(); unsubscribe(); }
  };
}

/** @param {import('./browser.mjs').StorageStore} store */
export function injectStorageSignal(store) {
  return createStorageSignal(store, inject(DestroyRef));
}
