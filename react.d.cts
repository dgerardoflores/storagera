import type { ReactiveStore } from './reactive.cjs';
export declare function useReactiveValue<T>(store: ReactiveStore<T>): readonly [T, (value: T) => void, () => void];
