import { getNativeBrowserStorage } from '@gerardofloresdev/storagera/native';
import { createStorageStore, type StorageStore } from '@gerardofloresdev/storagera/store';
import { createMemoryStorage } from '@gerardofloresdev/storagera/browser';

const store: StorageStore = createStorageStore(createMemoryStorage(), 'theme');
const native: () => Storage = getNativeBrowserStorage;
void [store, native];
import { createMemoryWebStorage } from '@gerardofloresdev/storagera/web-storage';
const memory: Storage = createMemoryWebStorage();
void memory;
