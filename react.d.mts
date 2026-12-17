import type { StorageStore } from './browser.mjs';
export declare function useStorageValue(store: StorageStore): readonly [
  string | null, (value: string) => void, () => void
];
