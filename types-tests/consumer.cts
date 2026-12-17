import Storage = require('@gerardofloresdev/storagera');
import browser = require('@gerardofloresdev/storagera/browser');
import react = require('@gerardofloresdev/storagera/react');
import vue = require('@gerardofloresdev/storagera/vue');

const legacy = new Storage(null, { strict: true });
const text: string | null = legacy.getItem('theme');
const store = browser.createStorageStore(browser.createMemoryStorage(), 'theme');
const value: string | null = store.getSnapshot();
react.useStorageValue(store);
vue.useStorageValue(store);
async function angularFromCommonJS() {
  const { createStorageSignal } = await import('@gerardofloresdev/storagera/angular');
  return createStorageSignal(store);
}
void [text, value, angularFromCommonJS];
