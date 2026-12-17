import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

test('browser entry and optional adapters bundle without Node built-ins', async () => {
  for (const source of [
    "import Storage, { createMemoryStorage } from '@gerardofloresdev/dom-storage'; console.log(new Storage(null), createMemoryStorage());",
    "import { useStorageValue } from '@gerardofloresdev/dom-storage/react'; console.log(useStorageValue);",
    "import { useStorageValue } from '@gerardofloresdev/dom-storage/vue'; console.log(useStorageValue);",
    "import { injectStorageSignal } from '@gerardofloresdev/dom-storage/angular'; console.log(injectStorageSignal);"
  ]) {
    const result = await build({
      stdin: { contents: source, resolveDir: process.cwd() },
      bundle: true, platform: 'browser', format: 'esm', write: false, metafile: true,
      external: ['react', 'vue', '@angular/core']
    });
    assert.ok(!Object.keys(result.metafile.inputs).some(name => name.endsWith('lib/index.js')));
  }
});
