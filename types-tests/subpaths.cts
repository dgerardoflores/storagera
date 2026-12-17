import native = require('@gerardofloresdev/storagera/native');
import store = require('@gerardofloresdev/storagera/store');
import browser = require('@gerardofloresdev/storagera/browser');

const value: string | null = store.createStorageStore(browser.createMemoryStorage(), 'theme').getSnapshot();
void [native.getNativeBrowserStorage, value];
import webStorage = require('@gerardofloresdev/storagera/web-storage');
const memory: Storage = webStorage.createMemoryWebStorage();
void memory;
