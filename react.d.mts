import type { ReactiveStore } from './reactive.mjs';
export declare function useReactiveValue<T>(store: ReactiveStore<T>): readonly [T, (value: T) => void, () => void];
