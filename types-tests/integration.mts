import { createMemoryStorage, createStorageStore } from '@gerardofloresdev/storagera/browser';
import { useStorageValue as useReactValue } from '@gerardofloresdev/storagera/react';
import { useStorageValue as useVueValue } from '@gerardofloresdev/storagera/vue';
import { createStorageSignal } from '@gerardofloresdev/storagera/angular';

const store = createStorageStore(createMemoryStorage(), 'theme');
const [value, set] = useReactValue(store);
set(value ?? 'dark');
useVueValue(store).set('light');
createStorageSignal(store).dispose();
// @ts-expect-error values are strings
store.set(42);
