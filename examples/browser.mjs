import { getNativeBrowserStorage } from '@gerardofloresdev/storagera/native';
import { createStorageStore } from '@gerardofloresdev/storagera/store';

// Call on the client. Pass a storage implementation to use this in tests.
export function createDraftStore(storage = getNativeBrowserStorage('localStorage')) {
  return createStorageStore(storage, 'draft');
}
