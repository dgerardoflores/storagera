import native = require('@gerardofloresdev/dom-storage/native');
import store = require('@gerardofloresdev/dom-storage/store');
import browser = require('@gerardofloresdev/dom-storage/browser');

const value: string | null = store.createStorageStore(browser.createMemoryStorage(), 'theme').getSnapshot();
void [native.getNativeBrowserStorage, value];
import webStorage = require('@gerardofloresdev/dom-storage/web-storage');
const memory: Storage = webStorage.createMemoryWebStorage();
void memory;
