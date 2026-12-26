<div align="center">
  <img src="https://raw.githubusercontent.com/dgerardoflores/storagera/main/.github/storagera-logo.png" width="112" alt="Storagera logo">
  <p>English · <a href="https://github.com/dgerardoflores/storagera/blob/main/README.es.md">Español</a></p>
  <h1>Storagera</h1>
  <p>Web Storage utilities for browsers and file-backed storage for Node.js.</p>
  <p>
    <a href="https://www.npmjs.com/package/@gerardofloresdev/storagera"><img src="https://img.shields.io/npm/v/@gerardofloresdev/storagera?style=flat-square" alt="npm version"></a>
    <a href="https://github.com/dgerardoflores/storagera/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/dgerardoflores/storagera/ci.yml?branch=main&style=flat-square" alt="CI status"></a>
    <a href="https://github.com/dgerardoflores/storagera/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue?style=flat-square" alt="License"></a>
  </p>
  <p><a href="https://www.npmjs.com/package/@gerardofloresdev/storagera">npm</a> · <a href="https://github.com/dgerardoflores/storagera">GitHub</a> · <a href="https://github.com/dgerardoflores/storagera/blob/main/docs/usage.md">Usage guide</a></p>
</div>

## Installation

**npm**

```sh
npm install @gerardofloresdev/storagera
```

**Yarn**

```sh
yarn add @gerardofloresdev/storagera
```

**pnpm**

```sh
pnpm add @gerardofloresdev/storagera
```

## Quick start

In a browser, create a store on the client and subscribe to changes.

```js
import { getNativeBrowserStorage } from '@gerardofloresdev/storagera/native';
import { createStorageStore } from '@gerardofloresdev/storagera/store';

const draft = createStorageStore(getNativeBrowserStorage('localStorage'), 'draft');
const unsubscribe = draft.subscribe(() => console.log(draft.getSnapshot()));
draft.set('Example draft'); // Logs: Example draft
// When the view is removed, call unsubscribe().
```

Use `sessionStorage` for a tab session. Browser storage can be blocked or full; handle errors in your application.

## Where data is stored

The store API manages access and subscriptions. The storage backend determines where values live.

| Backend | Location and lifetime |
| --- | --- |
| `localStorage` | In the browser's storage for the current origin. Values persist across browser sessions until cleared or evicted. |
| `sessionStorage` | In the browser's storage for the current origin and tab session. It normally lasts until the tab closes. |
| `createMemoryStorage()` | In a JavaScript Map owned by the storage instance. Values disappear when the instance is discarded or the process/page ends. |
| Node.js `new Storage(path)` | In a JSON file at the supplied path. Relative paths resolve from the process working directory. |

Browser values are strings and remain accessible to scripts on the same origin. `createStorageStore` notifies subscribers when writes go through the store. Direct writes to native storage in the same page do not notify those subscribers.

The Node.js constructor loads an existing JSON object from the file. Writes are queued and saved using a temporary file and rename. Call `Storage.flushStorage(storage)` to wait for pending writes and surface errors. Separate processes writing the same file are not coordinated.

Storagera does not encrypt data. Avoid storing secrets in browser storage or plaintext files.

## Examples

| Environment | Example |
| --- | --- |
| Browser | [Draft store](https://github.com/dgerardoflores/storagera/blob/main/examples/browser.mjs) |
| Node.js | [Save a draft to a file](https://github.com/dgerardoflores/storagera/blob/main/examples/node.cjs) |
| React | [Draft button](https://github.com/dgerardoflores/storagera/blob/main/examples/react.mjs) |
| Vue | [Draft button](https://github.com/dgerardoflores/storagera/blob/main/examples/vue.mjs) |
| Angular | [Draft signal](https://github.com/dgerardoflores/storagera/blob/main/examples/angular.mjs) |

For Node.js file storage:

```js
const Storage = require('@gerardofloresdev/storagera');

async function saveDraft() {
  const storage = new Storage('./draft.json', { strict: true });
  storage.setItem('draft', 'Example draft');
  await Storage.flushStorage(storage);
  return storage.getItem('draft'); // 'Example draft'
}
```

File writes are not coordinated across processes. Use a separate database when multiple processes must write concurrently.

## Storage options

- **Browser** — `localStorage` and `sessionStorage` with store subscriptions.
- **Memory** — `createMemoryStorage` for temporary data and tests.
- **Node.js** — file-backed storage with explicit flushing.
- **Frameworks** — optional React, Vue and Angular adapters.

Storagera does not encrypt data. For encryption, see the [secured-storage integration guide](https://github.com/dgerardoflores/storagera/blob/main/docs/usage.md#encrypted-storage-with-secured-storage).

## Documentation

[LocalStorage benchmark](https://github.com/dgerardoflores/storagera/blob/main/docs/benchmarks/localstorage.md)


[Usage](https://github.com/dgerardoflores/storagera/blob/main/docs/usage.md) · [Compatibility](https://github.com/dgerardoflores/storagera/blob/main/docs/compatibility.md) · [Publishing](https://github.com/dgerardoflores/storagera/blob/main/docs/publishing.md)

## Development

Requires Node.js 22.14 or newer and pnpm 12.29.0.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm run test:types
pnpm run test:examples
pnpm run test:docs
```

## License

MIT or Apache-2.0. Original implementation by AJ ONeal. See [LICENSE](https://github.com/dgerardoflores/storagera/blob/main/LICENSE) for Apache-2.0 terms.
