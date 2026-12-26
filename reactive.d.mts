export interface ReactiveStore<T> {
  getSnapshot(): T;
  getServerSnapshot(): T;
  subscribe(listener: () => void): () => void;
  set(value: T): void;
  update(updater: (value: T) => T): void;
  reset(): void;
}
export declare function createReactiveStore<T>(initialValue: T): ReactiveStore<T>;
export declare function createReactiveStore<T = unknown>(): ReactiveStore<T | null>;
