import type { StorageStore } from './browser.cjs';
export declare function useStorageValue(store: StorageStore): readonly [
  string | null, (value: string) => void, () => void
];
