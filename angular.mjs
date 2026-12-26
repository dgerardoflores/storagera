import { DestroyRef, inject, signal } from '@angular/core';
export function createReactiveSignal(store, destroyRef) {
  const value = signal(store.getSnapshot());
  const dispose = store.subscribe(() => value.set(store.getSnapshot()));
  const unregister = destroyRef?.onDestroy(dispose);
  return {
    value: value.asReadonly(), set: store.set, reset: store.reset,
    dispose() { unregister?.(); dispose(); }
  };
}
export function injectReactiveSignal(store) {
  return createReactiveSignal(store, inject(DestroyRef));
}
