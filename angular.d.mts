import type { DestroyRef, Signal } from '@angular/core';
import type { ReactiveStore } from './reactive.mjs';
export interface ReactiveSignal<T> {
  value: Signal<T>;
  set(value: T): void;
  reset(): void;
  dispose(): void;
}
export declare function createReactiveSignal<T>(store: ReactiveStore<T>, destroyRef?: DestroyRef): ReactiveSignal<T>;
export declare function injectReactiveSignal<T>(store: ReactiveStore<T>): ReactiveSignal<T>;
