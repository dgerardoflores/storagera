import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import renderer from 'react-test-renderer';
import { effectScope, nextTick } from 'vue';
import '@angular/compiler';
import { Injector, runInInjectionContext } from '@angular/core';
import { createMemoryStorage, createStorageStore } from '../browser.mjs';
import { useStorageValue as useReactValue } from '../react.mjs';
import { useStorageValue as useVueValue } from '../vue.mjs';
import { createStorageSignal, injectStorageSignal } from '../angular.mjs';

test('React renders SSR and subscribes to changes', () => {
  const store = createStorageStore(createMemoryStorage(), 'theme');
  store.set('dark');
  function View() {
    const [value] = useReactValue(store);
    return createElement('span', null, value ?? 'empty');
  }
  assert.match(renderToString(createElement(View)), /empty/);
  let root;
  renderer.act(() => { root = renderer.create(createElement(View)); });
  assert.deepEqual(root.toJSON().children, ['dark']);
  renderer.act(() => store.set('light'));
  assert.deepEqual(root.toJSON().children, ['light']);
  renderer.act(() => root.unmount());
});

test('Vue follows changes and releases subscriptions with its scope', async () => {
  const store = createStorageStore(createMemoryStorage(), 'theme');
  const scope = effectScope();
  let state;
  scope.run(() => { state = useVueValue(store); });
  state.set('dark');
  await nextTick();
  assert.equal(state.value.value, 'dark');
  scope.stop();
  store.set('light');
  assert.equal(state.value.value, 'dark');
});

test('Angular signals update and release on injector destruction', () => {
  const store = createStorageStore(createMemoryStorage(), 'theme');
  const injector = Injector.create({ providers: [] });
  const state = runInInjectionContext(injector, () => injectStorageSignal(store));
  state.set('dark');
  assert.equal(state.value(), 'dark');
  injector.destroy();
  store.set('light');
  assert.equal(state.value(), 'dark');
  const manual = createStorageSignal(store);
  manual.remove();
  assert.equal(manual.value(), null);
  manual.dispose();
});
