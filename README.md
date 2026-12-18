# Storagera

Web Storage utilities for browsers and file-backed storage for Node.js.

Utilidades de Web Storage para navegadores y almacenamiento en archivos para Node.js.

[npm](https://www.npmjs.com/package/@gerardofloresdev/storagera) · [GitHub](https://github.com/dgerardoflores/storagera)

## Installation / Instalación

```sh
pnpm add @gerardofloresdev/storagera
```

## Quick Start / Inicio rápido

Run in the browser / En el navegador

```js
import { getBrowserStorage, createStorageStore } from '@gerardofloresdev/storagera/browser';

const theme = createStorageStore(getBrowserStorage('localStorage'), 'theme');
const unsubscribe = theme.subscribe(() => console.log(theme.getSnapshot()));
theme.set('dark');
unsubscribe();
```

## Features / Funciones

- Browser localStorage and sessionStorage subscriptions. / Suscripciones a localStorage y sessionStorage.
- In-memory storage for tests and file-backed storage for Node.js. / Memoria para pruebas y archivos en Node.js.
- Separate React, Vue and Angular adapters. / Adaptadores separados para React, Vue y Angular.

## Notes / Notas

Access browser storage on the client. Storage can be blocked or full. Memory storage is not persistent. Separate Node.js processes writing the same file are not coordinated. / Accede al almacenamiento del navegador desde el cliente. Puede estar bloqueado o lleno. La memoria no persiste y los procesos de Node.js no coordinan escrituras al mismo archivo.

## Documentation / Documentación

[Usage](docs/usage.md) · [Compatibility](docs/compatibility.md) · [Publishing](docs/publishing.md) · [Web Storage standard](https://html.spec.whatwg.org/multipage/webstorage.html)

## Development / Desarrollo

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm run test:types
```

## License / Licencia

MIT or Apache-2.0. Original implementation by AJ ONeal. / Implementación original de AJ ONeal. See [LICENSE](LICENSE).
