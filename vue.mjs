import { getCurrentScope, onScopeDispose, readonly, shallowRef } from 'vue';
export function useReactiveValue(store) {
  const value = shallowRef(store.getSnapshot());
  const dispose = store.subscribe(() => { value.value = store.getSnapshot(); });
  if (getCurrentScope()) onScopeDispose(dispose);
  return { value: readonly(value), set: store.set, reset: store.reset, dispose };
}
