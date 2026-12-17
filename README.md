# @gerardofloresdev/dom-storage

[English](#english) · [Español](#español)

[Compatibility / Compatibilidad](./docs/compatibility.md) · [Publishing / Publicación](./docs/publishing.md)

## English

Web Storage helpers for JavaScript and TypeScript, with optional React, Vue and Angular adapters. The original Node.js CommonJS API remains available.

```sh
pnpm add @gerardofloresdev/dom-storage
```

### Migrating from the original package

This fork is published under a separate scope when released. To keep existing `dom-storage` imports, install an alias.

```sh
pnpm add dom-storage@npm:@gerardofloresdev/dom-storage
```

El alias conserva los imports anteriores. La licencia y atribución del proyecto original se mantienen.

### Browser

Use the observable wrapper when components need to react to changes. Run this on the client.

```js
import { getBrowserStorage, createStorageStore } from '@gerardofloresdev/dom-storage/browser';

const storage = getBrowserStorage('localStorage'); // or 'sessionStorage'
const theme = createStorageStore(storage, 'theme');

const unsubscribe = theme.subscribe(() => console.log(theme.getSnapshot()));
theme.set('dark');
unsubscribe();
```

For the actual browser object, including native events and property access, import `getNativeBrowserStorage` from `dom-storage/native`.

### Node.js

The original constructor is still available.

```js
const Storage = require('@gerardofloresdev/dom-storage');
const storage = new Storage('./db.json', { strict: true });

storage.setItem('theme', 'dark');
console.log(storage.getItem('theme'));
```

Wait for writes with `await storage.flush()`. It reports filesystem errors. File replacement is atomic on supported filesystems. Multiple processes writing the same file are not coordinated. Without `strict: true`, the legacy API also accepts JSON values.

### Tests and integrations

- `createMemoryStorage()` from `dom-storage/browser` provides an observable, isolated store.
- `createMemoryWebStorage()` from `dom-storage/web-storage` adds named property access for in-memory tests.
- React, Vue and Angular adapters are optional. See [framework examples](#frameworks--frameworks).
- To encrypt values, see [secured-storage integration](#secured-storage).

### Storage behavior

Browser storage stores strings and may throw when access is blocked or quota is exceeded. Wrapper writes notify same-page subscribers. Native `storage` events notify other documents sharing the area. Direct native writes in the same page bypass wrapper notifications.

`sessionStorage` is scoped to a tab. `clear()` clears the entire selected area. Memory storage does not persist or reproduce browser quotas, origin isolation or cross-tab events. The library does not encrypt data or provide atomic cross-tab updates.

Imports are SSR-safe. Obtain browser storage on the client and keep server request state isolated.

## Español

Utilidades de Web Storage para JavaScript y TypeScript, con adaptadores opcionales para React, Vue y Angular. La API CommonJS original de Node.js sigue disponible.

```sh
pnpm add @gerardofloresdev/dom-storage
```

### Migración desde el paquete original

Esta variante usa el scope `@gerardofloresdev`. Para conservar los imports anteriores cuando se publique, instala un alias.

```sh
pnpm add dom-storage@npm:@gerardofloresdev/dom-storage
```

### Navegador

Usa el wrapper observable cuando los componentes necesiten reaccionar a cambios. Ejecútalo en el cliente.

```js
import { getBrowserStorage, createStorageStore } from '@gerardofloresdev/dom-storage/browser';

const storage = getBrowserStorage('localStorage'); // o 'sessionStorage'
const theme = createStorageStore(storage, 'theme');

const unsubscribe = theme.subscribe(() => console.log(theme.getSnapshot()));
theme.set('dark');
unsubscribe();
```

Para obtener el objeto real del navegador, con sus eventos y propiedades, importa `getNativeBrowserStorage` desde `dom-storage/native`.

### Node.js

El constructor original sigue disponible.

```js
const Storage = require('@gerardofloresdev/dom-storage');
const storage = new Storage('./db.json', { strict: true });

storage.setItem('theme', 'dark');
console.log(storage.getItem('theme'));
```

Usa `await storage.flush()` para esperar las escrituras y recibir errores. El reemplazo es atómico en sistemas de archivos compatibles. No hay coordinación entre procesos. Sin `strict: true`, la API heredada también acepta valores JSON.

### Pruebas e integraciones

- `createMemoryStorage()` de `dom-storage/browser` crea un store observable y aislado.
- `createMemoryWebStorage()` de `dom-storage/web-storage` permite acceder a propiedades en pruebas en memoria.
- Los adaptadores de React, Vue y Angular son opcionales. Consulta los [ejemplos](#frameworks--frameworks).
- Para cifrar valores, consulta la [integración con secured-storage](#secured-storage).

### Comportamiento

El almacenamiento del navegador guarda texto y puede lanzar errores por restricciones o falta de espacio. Las escrituras mediante el wrapper notifican a sus suscriptores en la misma página. Los eventos nativos `storage` notifican a otros documentos que comparten el área. Las escrituras nativas directas en la misma página no notifican al wrapper.

`sessionStorage` está asociado a una pestaña. `clear()` borra toda el área seleccionada. La memoria no ofrece persistencia, cuotas del navegador, aislamiento por origen ni eventos entre pestañas. La biblioteca no cifra datos ni ofrece actualizaciones atómicas entre pestañas.

Los imports son compatibles con SSR. Obtén el almacenamiento del navegador en el cliente y mantén aislado el estado de cada solicitud del servidor.

## Frameworks / Frameworks

Create a stable store on the client. / Crea un store estable en el cliente.

```js
import { getBrowserStorage } from '@gerardofloresdev/dom-storage/browser';
import { createStorageStore } from '@gerardofloresdev/dom-storage/store';

const theme = createStorageStore(getBrowserStorage('localStorage'), 'theme');
```

**React 18+**

```jsx
import { useStorageValue } from '@gerardofloresdev/dom-storage/react';

function Theme({ store }) {
  const [value, set, remove] = useStorageValue(store);
  return <button onClick={() => set('dark')}>{value ?? 'default'}</button>;
}
```

**Vue 3.3+** · Inside `setup()` / Dentro de `setup()`

```js
import { useStorageValue } from '@gerardofloresdev/dom-storage/vue';

const { value, set, remove, dispose } = useStorageValue(theme);
```

**Angular 17+** · Inside an injection context / Dentro de un contexto de inyección

```ts
import { injectStorageSignal } from '@gerardofloresdev/dom-storage/angular';

const themeSignal = injectStorageSignal(theme);
// Read / Leer: themeSignal.value()
```

React cleans up on unmount. Vue and Angular clean up with their owning scope. For manual lifecycle management, use `dispose()` on the returned state. / React limpia al desmontar. Vue y Angular limpian al destruir su contexto. Para gestionar el ciclo de vida manualmente, usa `dispose()`.

## TypeScript and CommonJS / TypeScript y CommonJS

Browser, React, Vue, native, store and Web Storage entries support ESM and CommonJS. Angular uses ESM. / Las entradas de navegador, React, Vue, native, store y Web Storage admiten ESM y CommonJS. Angular usa ESM.

```ts
import { createMemoryStorage, createStorageStore } from '@gerardofloresdev/dom-storage/browser';
import type { StorageStore } from '@gerardofloresdev/dom-storage/browser';

const theme: StorageStore = createStorageStore(createMemoryStorage(), 'theme');
theme.set('dark');
```

```js
const { createMemoryWebStorage } = require('@gerardofloresdev/dom-storage/web-storage');
const storage = createMemoryWebStorage();
storage.setItem('theme', 'dark');
console.log(storage.theme);
```

## secured-storage

Optional encrypted storage / Cifrado opcional

```js
import { createMemoryWebStorage } from '@gerardofloresdev/dom-storage/web-storage';
import { createDomStorageAdapter } from 'secured-storage/dom-storage';
import { createSecureVault } from 'secured-storage/vault';

// In-memory test; passphrase supplied by the user.
// Prueba en memoria; el usuario proporciona la contraseña.
const storage = createDomStorageAdapter(createMemoryWebStorage());
const vault = await createSecureVault({
  namespace: 'tests', driver: 'custom', storage, requireWebLocks: false
});
await vault.initialize(passphrase);
await vault.set('theme', 'dark');
vault.dispose();
```

The example has no persistence or cross-tab coordination. For persistent browser storage, use the built-in drivers of secured-storage. / El ejemplo no ofrece persistencia ni coordinación entre pestañas. Para persistencia en el navegador, usa los controladores de secured-storage.

## Bundle size / Tamaño

Measured with esbuild, ES2020, minification and separate compression. Framework runtimes are excluded. / Medido con esbuild, ES2020, minificación y compresión independiente. Se excluyen los frameworks.

| Entry / Entrada | Minified | gzip | Brotli |
| --- | ---: | ---: | ---: |
| Native | 287 B | 192 B | 160 B |
| Store | 330 B | 234 B | 199 B |
| Memory | 1,584 B | 699 B | 598 B |
| Web Storage emulation | 1,985 B | 775 B | 668 B |
| Observable | 1,671 B | 723 B | 619 B |
| Browser | 2,398 B | 968 B | 852 B |
| Node.js legacy | 3,793 B | 1,614 B | 1,478 B |
| React | 161 B | 145 B | 116 B |
| Vue | 268 B | 209 B | 173 B |
| Angular | 334 B | 238 B | 203 B |

Adapter sizes exclude storage. Actual chunks depend on imports and bundler. / Los adaptadores excluyen el almacenamiento. Los chunks reales dependen de los imports y del empaquetador.

## Development / Desarrollo

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm test
pnpm run check:js
pnpm run test:types
pnpm run size:chunks
pnpm exec playwright install chromium firefox webkit
pnpm run test:browser
pnpm run test:wpt
pnpm run test:integration
```

`pnpm test` checks size budgets. `pnpm run size` also reports deflate and Zstandard when supported by Node.js. / `pnpm test` verifica los límites de tamaño. `pnpm run size` también mide deflate y Zstandard cuando Node.js lo permite.

Web Storage reference / Referencia de Web Storage · [HTML Standard](https://html.spec.whatwg.org/multipage/webstorage.html)

Based on [AJ ONeal’s original project](https://git.coolaj86.com/coolaj86/dom-storage.js). The original code is copyright AJ ONeal, dual-licensed MIT or Apache-2.0. / El código original pertenece a AJ ONeal bajo licencia MIT o Apache-2.0. See / Consulta [LICENSE](./LICENSE).
