import { createReactiveStore } from '@gerardofloresdev/storagera';
const store = createReactiveStore('hello');
store.set('world');
// @ts-expect-error A string store rejects numbers.
store.set(1);
