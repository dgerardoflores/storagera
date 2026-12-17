import { build } from 'esbuild';
import { measureCompression } from './compression.mjs';
import { basename } from 'node:path';

const entries = {
  native: "export { getNativeBrowserStorage } from '@gerardofloresdev/dom-storage/native';",
  store: "export { createStorageStore } from '@gerardofloresdev/dom-storage/store';",
  memory: "export { createMemoryStorage } from '@gerardofloresdev/dom-storage/browser';",
  observable: "export { getBrowserStorage } from '@gerardofloresdev/dom-storage/browser';",
  react: "export { useStorageValue } from '@gerardofloresdev/dom-storage/react';",
  vue: "export { useStorageValue } from '@gerardofloresdev/dom-storage/vue';",
  angular: "export { injectStorageSignal } from '@gerardofloresdev/dom-storage/angular';"
};

const result = await build({
  entryPoints: Object.keys(entries).map(name => 'measure:' + name),
  plugins: [{
    name: 'measure-entries',
    setup(builder) {
      builder.onResolve({ filter: /^measure:/ }, args => ({
        path: args.path.slice(8), namespace: 'measure'
      }));
      builder.onLoad({ filter: /.*/, namespace: 'measure' }, args => ({
        contents: entries[args.path], resolveDir: process.cwd(), loader: 'js'
      }));
    }
  }],
  outdir: 'virtual-dist', bundle: true, splitting: true, minify: true,
  treeShaking: true, platform: 'browser', format: 'esm', target: 'es2020',
  legalComments: 'none', write: false, external: ['react', 'vue', '@angular/core']
});
const rows = result.outputFiles.map(file => ({
  chunk: basename(file.path),
  ...measureCompression(file.contents)
}));
console.table(rows);
console.log('Total across all chunks (compressed independently):', rows.reduce(
  (sum, row) => ({ min: sum.min + row.min, gzip: sum.gzip + row.gzip, brotli: sum.brotli + row.brotli }),
  { min: 0, gzip: 0, brotli: 0 }
));
