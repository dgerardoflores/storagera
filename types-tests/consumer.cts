import Storage = require('@gerardofloresdev/dom-storage');
import browser = require('@gerardofloresdev/dom-storage/browser');
import react = require('@gerardofloresdev/dom-storage/react');
import vue = require('@gerardofloresdev/dom-storage/vue');

const legacy = new Storage(null, { strict: true });
const text: string | null = legacy.getItem('theme');
const store = browser.createStorageStore(browser.createMemoryStorage(), 'theme');
const value: string | null = store.getSnapshot();
react.useStorageValue(store);
vue.useStorageValue(store);
async function angularFromCommonJS() {
  const { createStorageSignal } = await import('@gerardofloresdev/dom-storage/angular');
  return createStorageSignal(store);
}
void [text, value, angularFromCommonJS];
