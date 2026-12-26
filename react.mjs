import { useSyncExternalStore } from 'react';
export function useReactiveValue(store) {
  const value = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  return [value, store.set, store.reset];
}
