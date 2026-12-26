import { injectStorageSignal } from '@gerardofloresdev/storagera/angular';

// Call in an Angular injection context, such as a component field initializer.
export function useDraftSignal(store) {
  return injectStorageSignal(store);
}
