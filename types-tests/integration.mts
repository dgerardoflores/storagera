import { createMemoryStorage, createStorageStore } from '@gerardofloresdev/dom-storage/browser';
import { useStorageValue as useReactValue } from '@gerardofloresdev/dom-storage/react';
import { useStorageValue as useVueValue } from '@gerardofloresdev/dom-storage/vue';
import { createStorageSignal } from '@gerardofloresdev/dom-storage/angular';

const store = createStorageStore(createMemoryStorage(), 'theme');
const [value, set] = useReactValue(store);
set(value ?? 'dark');
useVueValue(store).set('light');
createStorageSignal(store).dispose();
// @ts-expect-error values are strings
store.set(42);
