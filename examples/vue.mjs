import { defineComponent, h } from 'vue';
import { useStorageValue } from '@gerardofloresdev/storagera/vue';

export function createDraftButton(store) {
  return defineComponent({
    setup() {
      const { value, set } = useStorageValue(store);
      return () => h('button', { onClick: () => set('Example draft') }, value.value ?? 'Save draft');
    }
  });
}
