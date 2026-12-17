import { getNativeBrowserStorage } from '@gerardofloresdev/dom-storage/native';
import { createStorageStore, type StorageStore } from '@gerardofloresdev/dom-storage/store';
import { createMemoryStorage } from '@gerardofloresdev/dom-storage/browser';

const store: StorageStore = createStorageStore(createMemoryStorage(), 'theme');
const native: () => Storage = getNativeBrowserStorage;
void [store, native];
import { createMemoryWebStorage } from '@gerardofloresdev/dom-storage/web-storage';
const memory: Storage = createMemoryWebStorage();
void memory;
