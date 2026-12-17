import { build } from 'esbuild';
import { measureCompression } from './compression.mjs';

const scenarios = {
  'native/subpath': "export { getNativeBrowserStorage } from '@gerardofloresdev/dom-storage/native';",
  'native/browser': "export { getNativeBrowserStorage } from '@gerardofloresdev/dom-storage/browser';",
  'store/subpath': "export { createStorageStore } from '@gerardofloresdev/dom-storage/store';",
  'store/browser': "export { createStorageStore } from '@gerardofloresdev/dom-storage/browser';",
  webStorage: "export { createMemoryWebStorage } from '@gerardofloresdev/dom-storage/web-storage';",
  memory: "export { createMemoryStorage } from '@gerardofloresdev/dom-storage/browser';",
  observable: "export { getBrowserStorage, createObservableStorage } from '@gerardofloresdev/dom-storage/browser';",
  browser: "export * from '@gerardofloresdev/dom-storage/browser'; export { default } from '@gerardofloresdev/dom-storage/browser';",
  react: "export { useStorageValue } from '@gerardofloresdev/dom-storage/react';",
  vue: "export { useStorageValue } from '@gerardofloresdev/dom-storage/vue';",
  angular: "export { createStorageSignal, injectStorageSignal } from '@gerardofloresdev/dom-storage/angular';",
  legacy: "export { default } from '@gerardofloresdev/dom-storage';"
};

// Bytes per separately bundled entry, excluding framework runtimes.
const budgets = {
  'native/subpath': [205, 175],
  'native/browser': [205, 160],
  'store/subpath': [250, 215],
  'store/browser': [250, 215],
  webStorage: [800, 690],
  memory: [735, 630],
  observable: [760, 650],
  browser: [1010, 890],
  react: [155, 130],
  vue: [220, 185],
  angular: [250, 220],
  legacy: [1700, 1550]
};

let failed = false;
const rows = [];
for (const [name, source] of Object.entries(scenarios)) {
  const legacy = name === 'legacy';
  const result = await build({
    stdin: { contents: source, resolveDir: process.cwd() },
    bundle: true, minify: true, treeShaking: true, write: false,
    platform: legacy ? 'node' : 'browser', format: legacy ? 'cjs' : 'esm',
    target: 'es2020', legalComments: 'none',
    external: ['react', 'vue', '@angular/core']
  });
  const metrics = measureCompression(result.outputFiles[0].contents);
  const { gzip, brotli } = metrics;
  rows.push({ entry: name, ...metrics });
  if (process.argv.includes('--check') && (gzip > budgets[name][0] || brotli > budgets[name][1])) {
    console.error(name + ' exceeds its gzip/Brotli budget');
    failed = true;
  }
}
console.table(rows);
if (failed) process.exitCode = 1;
