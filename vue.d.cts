import type { Ref } from 'vue';
import type { ReactiveStore } from './reactive.cjs';
export declare function useReactiveValue<T>(store: ReactiveStore<T>): {
  value: Readonly<Ref<T>>;
  set(value: T): void;
  reset(): void;
  dispose(): void;
};
