// @ts-check
import { createMemoryStorage, createStorageStore } from '@gerardofloresdev/dom-storage/browser';
import { useStorageValue } from '@gerardofloresdev/dom-storage/react';
const store = createStorageStore(createMemoryStorage(), 'theme');
store.set('dark');
// @ts-expect-error Storage values must be strings.
store.set(42);
const read = () => store.getSnapshot();
void [read, useStorageValue];
