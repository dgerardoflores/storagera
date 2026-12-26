import { createElement } from 'react';
import { useStorageValue } from '@gerardofloresdev/storagera/react';

// Pass a client-created draft store to this component.
export function DraftButton({ store }) {
  const [draft, setDraft] = useStorageValue(store);
  return createElement('button', { onClick: () => setDraft('Example draft') }, draft ?? 'Save draft');
}
