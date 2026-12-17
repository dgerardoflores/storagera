import type { DestroyRef, Signal } from '@angular/core';
import type { StorageStore } from './browser.mjs';
export interface StorageSignal {
  value: Signal<string | null>;
  set(value: string): void;
  remove(): void;
  dispose(): void;
}
export declare function createStorageSignal(store: StorageStore, destroyRef?: DestroyRef): StorageSignal;
export declare function injectStorageSignal(store: StorageStore): StorageSignal;
