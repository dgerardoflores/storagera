import type { Ref } from 'vue';
import type { StorageStore } from './browser.mjs';
export declare function useStorageValue(store: StorageStore): {
  value: Readonly<Ref<string | null>>;
  set(value: string): void;
  remove(): void;
  dispose(): void;
};
