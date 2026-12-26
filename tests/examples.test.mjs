import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import renderer from 'react-test-renderer';
import { effectScope, nextTick } from 'vue';
import '@angular/compiler';
import { Injector, runInInjectionContext } from '@angular/core';
import { createMemoryStorage } from '@gerardofloresdev/storagera/browser';
import { createDraftStore } from '../examples/browser.mjs';
import { DraftButton } from '../examples/react.mjs';
import { createDraftButton } from '../examples/vue.mjs';
import { useDraftSignal } from '../examples/angular.mjs';

const require = createRequire(import.meta.url);
const { saveDraft } = require('../examples/node.cjs');

test('browser draft example notifies and releases subscribers', () => {
  const store = createDraftStore(createMemoryStorage());
  let calls = 0;
  const stop = store.subscribe(() => calls++);
  store.set('Example draft');
  assert.equal(store.getSnapshot(), 'Example draft');
  stop();
  store.remove();
  assert.equal(calls, 1);
});

test('Node example flushes the draft to the requested file', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'storagera-example-'));
  try {
    const path = join(dir, 'draft.json');
    assert.equal(await saveDraft(path, 'Example draft'), 'Example draft');
    assert.deepEqual(JSON.parse(await readFile(path, 'utf8')), { draft: 'Example draft' });
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('React example updates its button', () => {
  const store = createDraftStore(createMemoryStorage());
  let root;
  renderer.act(() => { root = renderer.create(createElement(DraftButton, { store })); });
  renderer.act(() => root.root.findByType('button').props.onClick());
  assert.deepEqual(root.toJSON().children, ['Example draft']);
  renderer.act(() => root.unmount());
});

test('Vue and Angular examples track draft updates and dispose', async () => {
  const store = createDraftStore(createMemoryStorage());
  const scope = effectScope();
  let render;
  scope.run(() => { render = createDraftButton(store).setup(); });
  const injector = Injector.create({ providers: [] });
  const signal = runInInjectionContext(injector, () => useDraftSignal(store));
  signal.set('Example draft');
  await nextTick();
  assert.equal(render().children, 'Example draft');
  assert.equal(signal.value(), 'Example draft');
  scope.stop();
  injector.destroy();
  store.remove();
  assert.equal(signal.value(), 'Example draft');
});
