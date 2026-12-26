import { createReactiveStore, type ReactiveStore } from '@gerardofloresdev/storagera';
import { useReactiveValue } from '@gerardofloresdev/storagera/react';
import { useReactiveValue as useVueValue } from '@gerardofloresdev/storagera/vue';
import { createReactiveSignal } from '@gerardofloresdev/storagera/angular';
const store: ReactiveStore<number> = createReactiveStore(1);
store.update(n => n + 1);
// @ts-expect-error A number store rejects strings.
store.set('wrong');
const react = useReactiveValue(store);
const vue = useVueValue(store);
const angular = createReactiveSignal(store);
void [react, vue, angular];
