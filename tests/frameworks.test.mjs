import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import renderer from 'react-test-renderer';
import { effectScope, nextTick } from 'vue';
import '@angular/compiler';
import { Injector, runInInjectionContext } from '@angular/core';
import { createReactiveStore } from '@gerardofloresdev/storagera';
import { useReactiveValue } from '@gerardofloresdev/storagera/react';
import { useReactiveValue as useVueValue } from '@gerardofloresdev/storagera/vue';
import { injectReactiveSignal } from '@gerardofloresdev/storagera/angular';
test('React renders, subscribes and releases', () => {
  const store = createReactiveStore(1);
  function View() { const [value] = useReactiveValue(store); return createElement('span', null, value); }
  assert.match(renderToString(createElement(View)), /1/);
  let root;
  renderer.act(() => { root = renderer.create(createElement(View)); });
  renderer.act(() => store.set(2));
  assert.deepEqual(root.toJSON().children, ['2']);
  renderer.act(() => root.unmount());
});
test('Vue updates and releases with its scope', async () => {
  const store = createReactiveStore(1), scope = effectScope();
  let state;
  scope.run(() => { state = useVueValue(store); });
  store.set(2); await nextTick();
  assert.equal(state.value.value, 2);
  scope.stop(); store.set(3);
  assert.equal(state.value.value, 2);
});
test('Angular releases with its injector', () => {
  const store = createReactiveStore(1), injector = Injector.create({ providers: [] });
  const state = runInInjectionContext(injector, () => injectReactiveSignal(store));
  store.set(2); assert.equal(state.value(), 2);
  injector.destroy(); store.set(3); assert.equal(state.value(), 2);
});
