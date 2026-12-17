# Storagera

`@gerardofloresdev/storagera`

[English](#english) · [Español](#español)

## English

Web Storage utilities for JavaScript and TypeScript. Use browser `localStorage` and `sessionStorage` with subscriptions, create an in-memory store for tests, or save data to a file in Node.js. React, Vue and Angular adapters are available as separate imports.

### Install

```sh
npm install @gerardofloresdev/storagera
```

For projects importing the previous scoped package, an npm alias can preserve the import path after you review the API changes:

```sh
npm install @gerardofloresdev/dom-storage@npm:@gerardofloresdev/storagera
```

### Browser

```js
import { getBrowserStorage, createStorageStore } from '@gerardofloresdev/storagera/browser';

const storage = getBrowserStorage('localStorage'); // or 'sessionStorage'
const theme = createStorageStore(storage, 'theme');

const unsubscribe = theme.subscribe(() => console.log(theme.getSnapshot()));
theme.set('dark');
unsubscribe();
```

Call `getBrowserStorage` on the client. Imports are safe during server-side rendering. Use `getNativeBrowserStorage` from `/native` for the actual browser `Storage` object. Direct writes to that object in the same page do not notify subscribers. Use the store to write and notify subscribers.

### React, Vue and Angular

Create a store on the client and pass it to the component. The examples below use this store:

```js
import { getBrowserStorage, createStorageStore } from '@gerardofloresdev/storagera/browser';

const store = createStorageStore(getBrowserStorage('localStorage'), 'theme');
```

In React:

```jsx
import { useStorageValue } from '@gerardofloresdev/storagera/react';

function ThemeButton({ store }) {
  const [theme, setTheme] = useStorageValue(store);
  return <button onClick={() => setTheme('dark')}>{theme ?? 'default'}</button>;
}
```

In Vue, call the composable inside `setup()`:

```js
import { useStorageValue } from '@gerardofloresdev/storagera/vue';

const { value, set, remove, dispose } = useStorageValue(store);
```

In Angular, call the adapter in an injection context:

```ts
import { injectStorageSignal } from '@gerardofloresdev/storagera/angular';

const theme = injectStorageSignal(store);
console.log(theme.value());
```

React unsubscribes on unmount. Vue and Angular clean up with their owning scope. Use `dispose()` when managing a subscription manually.

### Node.js

The CommonJS constructor supports file-backed storage:

```js
const Storage = require('@gerardofloresdev/storagera');

async function save() {
  const storage = new Storage('./db.json', { strict: true });
  storage.setItem('theme', 'dark');
  await Storage.flushStorage(storage);
  console.log(storage.getItem('theme'));
}

save().catch(console.error);
```

`Storage.flushStorage(storage)` waits for pending writes and reports errors. File replacement uses a temporary file and rename. Separate processes writing the same file are not coordinated. Without `strict: true`, the legacy API also accepts JSON values.

### Imports

| Subpath | Exports |
| --- | --- |
| `/browser` | `getBrowserStorage`, `createObservableStorage`, `createMemoryStorage`, `createStorageStore` |
| `/native` | `getNativeBrowserStorage` |
| `/store` | `createStorageStore` |
| `/web-storage` | `createMemoryWebStorage` |
| `/react`, `/vue` | `useStorageValue` |
| `/angular` | `injectStorageSignal`, `createStorageSignal` |

Subpaths are relative to `@gerardofloresdev/storagera`. For tests that need Web Storage methods and named properties:

```js
import { createMemoryWebStorage } from '@gerardofloresdev/storagera/web-storage';

const storage = createMemoryWebStorage();
storage.setItem('theme', 'dark');
console.log(storage.theme);
```

Browser storage can be blocked or full. Memory storage has no persistence, browser quotas or cross-tab events. These implementations do not encrypt data. See the [compatibility guide](./docs/compatibility.md) for migration and error handling.

### Storage interface

Storage instances expose `getItem`, `setItem`, `removeItem`, `key`, `clear` and `length`. Subscriptions live in `createStorageStore` or `subscribeStorage` from `/browser`. In Node.js, use `Storage.flushStorage(storage)` instead of the former instance method `storage.flush()`.

### Encrypted storage with secured-storage

[secured-storage](https://www.npmjs.com/package/secured-storage) can use a synchronous Storagera instance through `secured-storage/storagera`. The adapter requires a secured-storage release that includes this subpath.

```js
import { createMemoryWebStorage } from '@gerardofloresdev/storagera/web-storage';
import { createStorageraAdapter } from 'secured-storage/storagera';
import { createSecureVault } from 'secured-storage/vault';

const storage = createStorageraAdapter(createMemoryWebStorage());
const vault = await createSecureVault({
  namespace: 'test', driver: 'custom', storage, requireWebLocks: false
});
// For a new test vault, supply a passphrase from the user.
await vault.initialize(passphrase);
await vault.set('theme', 'dark');
vault.dispose();
```

This example is in memory. Reuse the adapter for same-context notifications. For persistent browser data, prefer the built-in secured-storage drivers and keep Web Locks enabled.

### Bundle size

In the project's esbuild check, `/native` is about 194 B gzip and `/store` about 236 B gzip, measured separately. Application bundles depend on the bundler and imports. Run `pnpm run size:chunks` to measure the entries.

## Español

Utilidades de Web Storage para JavaScript y TypeScript. Permiten usar `localStorage` y `sessionStorage` con suscripciones, crear almacenamiento en memoria para pruebas o guardar datos en un archivo con Node.js. Hay adaptadores separados para React, Vue y Angular.

### Instalación

```sh
npm install @gerardofloresdev/storagera
```

Si tu proyecto importa el paquete anterior, puedes conservar la ruta con un alias después de revisar los cambios de API:

```sh
npm install @gerardofloresdev/dom-storage@npm:@gerardofloresdev/storagera
```

### Navegador

```js
import { getBrowserStorage, createStorageStore } from '@gerardofloresdev/storagera/browser';

const storage = getBrowserStorage('localStorage'); // o 'sessionStorage'
const theme = createStorageStore(storage, 'theme');

const unsubscribe = theme.subscribe(() => console.log(theme.getSnapshot()));
theme.set('dark');
unsubscribe();
```

Llama a `getBrowserStorage` en el cliente. Los imports se pueden cargar durante el renderizado del servidor. Para obtener el objeto `Storage` nativo, usa `getNativeBrowserStorage` de `/native`. Las escrituras directas al objeto nativo no notifican a los suscriptores de la misma página. Escribe mediante el store para notificarlos.

### React, Vue y Angular

Crea el store en el cliente y pásalo al componente. Los ejemplos usan este store:

```js
import { getBrowserStorage, createStorageStore } from '@gerardofloresdev/storagera/browser';

const store = createStorageStore(getBrowserStorage('localStorage'), 'theme');
```

En React:

```jsx
import { useStorageValue } from '@gerardofloresdev/storagera/react';

function ThemeButton({ store }) {
  const [theme, setTheme] = useStorageValue(store);
  return <button onClick={() => setTheme('dark')}>{theme ?? 'default'}</button>;
}
```

En Vue, llama al composable dentro de `setup()`:

```js
import { useStorageValue } from '@gerardofloresdev/storagera/vue';

const { value, set, remove, dispose } = useStorageValue(store);
```

En Angular, usa el adaptador dentro de un contexto de inyección:

```ts
import { injectStorageSignal } from '@gerardofloresdev/storagera/angular';

const theme = injectStorageSignal(store);
console.log(theme.value());
```

React cancela la suscripción al desmontar el componente. Vue y Angular la cancelan al destruir su contexto. Usa `dispose()` si gestionas la suscripción manualmente.

### Node.js

El constructor CommonJS permite guardar datos en un archivo:

```js
const Storage = require('@gerardofloresdev/storagera');

async function save() {
  const storage = new Storage('./db.json', { strict: true });
  storage.setItem('theme', 'dark');
  await Storage.flushStorage(storage);
  console.log(storage.getItem('theme'));
}

save().catch(console.error);
```

`Storage.flushStorage(storage)` espera las escrituras pendientes y comunica los errores. El archivo se reemplaza mediante un archivo temporal y un renombrado. Los procesos que escriben en el mismo archivo no se coordinan. Sin `strict: true`, la API anterior también acepta valores JSON.

### Imports

| Subruta | Exportaciones |
| --- | --- |
| `/browser` | `getBrowserStorage`, `createObservableStorage`, `createMemoryStorage`, `createStorageStore` |
| `/native` | `getNativeBrowserStorage` |
| `/store` | `createStorageStore` |
| `/web-storage` | `createMemoryWebStorage` |
| `/react`, `/vue` | `useStorageValue` |
| `/angular` | `injectStorageSignal`, `createStorageSignal` |

Las subrutas son relativas a `@gerardofloresdev/storagera`. Para pruebas que necesitan métodos y propiedades de Web Storage:

```js
import { createMemoryWebStorage } from '@gerardofloresdev/storagera/web-storage';

const storage = createMemoryWebStorage();
storage.setItem('theme', 'dark');
console.log(storage.theme);
```

El navegador puede bloquear el almacenamiento o quedarse sin espacio. La memoria no ofrece persistencia, cuotas del navegador ni eventos entre pestañas. Estas implementaciones no cifran los datos. Consulta la [guía de compatibilidad](./docs/compatibility.md) para migración y manejo de errores.

### Interfaz Storage

Las instancias exponen `getItem`, `setItem`, `removeItem`, `key`, `clear` y `length`. Las suscripciones se gestionan con `createStorageStore` o `subscribeStorage` de `/browser`. En Node.js, usa `Storage.flushStorage(storage)` en lugar del antiguo método `storage.flush()`.

### Cifrado con secured-storage

[secured-storage](https://www.npmjs.com/package/secured-storage) puede usar una instancia síncrona de Storagera mediante `secured-storage/storagera`. Se requiere una versión de secured-storage que incluya esa subruta.

El ejemplo anterior usa memoria. Reutiliza el adaptador para recibir notificaciones dentro del mismo contexto. Para datos persistentes en el navegador, usa los controladores de secured-storage y mantén Web Locks habilitado.

### Tamaño

En la medición del proyecto con esbuild, `/native` y `/store` ocupan unos 194 B y 236 B con gzip, respectivamente, por separado. El tamaño final depende del empaquetador y de los imports. Puedes medirlos con `pnpm run size:chunks`.

---

## Development / Desarrollo

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm run test:types
pnpm run check:js
pnpm run test:integration
pnpm exec playwright install chromium firefox webkit
pnpm run test:browser
pnpm run test:wpt
```

[Web Storage standard](https://html.spec.whatwg.org/multipage/webstorage.html) · [License](./LICENSE)

The original implementation is copyright AJ ONeal, under MIT or Apache-2.0. / La implementación original pertenece a AJ ONeal bajo MIT o Apache-2.0. [Original project](https://git.coolaj86.com/coolaj86/dom-storage.js)
