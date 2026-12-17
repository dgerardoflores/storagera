// @ts-check
import { createMemoryStorage, createStorageStore } from '@gerardofloresdev/storagera/browser';
import { useStorageValue } from '@gerardofloresdev/storagera/react';
const store = createStorageStore(createMemoryStorage(), 'theme');
store.set('dark');
// @ts-expect-error Storage values must be strings.
store.set(42);
const read = () => store.getSnapshot();
void [read, useStorageValue];
