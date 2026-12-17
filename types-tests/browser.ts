import BrowserStorage, { createMemoryStorage, createStorageStore } from '@gerardofloresdev/dom-storage';
const storage = new BrowserStorage(null);
const store = createStorageStore(createMemoryStorage(), 'theme');
store.set('dark');
// @ts-expect-error Only strings are supported.
store.set(42);
void storage;
