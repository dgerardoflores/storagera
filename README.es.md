<div align="center">
  <img src="https://raw.githubusercontent.com/dgerardoflores/storagera/main/.github/storagera-logo.png" width="112" alt="Storagera logo">
  <p><a href="https://github.com/dgerardoflores/storagera/blob/main/README.md">English</a> · Español</p>
  <h1>Storagera</h1>
  <p>Utilidades de Web Storage para navegadores y almacenamiento en archivos para Node.js.</p>
  <p>
    <a href="https://www.npmjs.com/package/@gerardofloresdev/storagera"><img src="https://img.shields.io/npm/v/@gerardofloresdev/storagera?style=flat-square" alt="Versión npm"></a>
    <a href="https://github.com/dgerardoflores/storagera/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/dgerardoflores/storagera/ci.yml?branch=main&style=flat-square" alt="Estado de CI"></a>
    <a href="https://github.com/dgerardoflores/storagera/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue?style=flat-square" alt="Licencia"></a>
  </p>
  <p><a href="https://www.npmjs.com/package/@gerardofloresdev/storagera">npm</a> · <a href="https://github.com/dgerardoflores/storagera">GitHub</a> · <a href="https://github.com/dgerardoflores/storagera/blob/main/docs/usage.md#español">Guía de uso</a></p>
</div>

## Instalación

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

## Inicio rápido

En el navegador, crea un store en el cliente y suscríbete a los cambios.

```js
import { getNativeBrowserStorage } from '@gerardofloresdev/storagera/native';
import { createStorageStore } from '@gerardofloresdev/storagera/store';

const draft = createStorageStore(getNativeBrowserStorage('localStorage'), 'draft');
const unsubscribe = draft.subscribe(() => console.log(draft.getSnapshot()));
draft.set('Borrador de ejemplo'); // Muestra: Borrador de ejemplo
// Al retirar la vista, llama a unsubscribe().
```

Usa `sessionStorage` para una sesión de pestaña. El navegador puede bloquear el almacenamiento o agotar su cuota. Gestiona estos errores en tu aplicación.

## Dónde se almacenan los datos

La API de store gestiona el acceso y las suscripciones. El backend de almacenamiento determina dónde residen los valores.

| Backend | Ubicación y duración |
| --- | --- |
| `localStorage` | En el almacenamiento del navegador para el origen actual. Los valores persisten entre sesiones hasta que se borran o el navegador los elimina. |
| `sessionStorage` | En el almacenamiento del navegador para el origen y la sesión de la pestaña. Normalmente dura hasta cerrar la pestaña. |
| `createMemoryStorage()` | En un Map de JavaScript propio de la instancia. Los valores desaparecen al descartar la instancia o finalizar la página o el proceso. |
| Node.js `new Storage(path)` | En un archivo JSON en la ruta indicada. Las rutas relativas parten del directorio de trabajo del proceso. |

Los valores del navegador son cadenas y los scripts del mismo origen pueden acceder a ellos. `createStorageStore` notifica a sus suscriptores cuando se escribe mediante el store. Las escrituras directas al almacenamiento nativo en la misma página no notifican a esos suscriptores.

El constructor de Node.js carga el objeto JSON existente en el archivo. Las escrituras se ponen en cola y se guardan mediante un archivo temporal y un renombrado. Llama a `Storage.flushStorage(storage)` para esperar las escrituras pendientes y detectar errores. Los procesos independientes que escriben el mismo archivo no se coordinan.

Storagera no cifra los datos. Evita guardar secretos en el navegador o en archivos de texto sin cifrar.

## Ejemplos

| Entorno | Ejemplo |
| --- | --- |
| Navegador | [Store de borradores](https://github.com/dgerardoflores/storagera/blob/main/examples/browser.mjs) |
| Node.js | [Guardar un borrador en un archivo](https://github.com/dgerardoflores/storagera/blob/main/examples/node.cjs) |
| React | [Botón de borrador](https://github.com/dgerardoflores/storagera/blob/main/examples/react.mjs) |
| Vue | [Botón de borrador](https://github.com/dgerardoflores/storagera/blob/main/examples/vue.mjs) |
| Angular | [Señal de borrador](https://github.com/dgerardoflores/storagera/blob/main/examples/angular.mjs) |

Almacenamiento en archivos con Node.js

```js
const Storage = require('@gerardofloresdev/storagera');

async function saveDraft() {
  const storage = new Storage('./draft.json', { strict: true });
  storage.setItem('draft', 'Borrador de ejemplo');
  await Storage.flushStorage(storage);
  return storage.getItem('draft'); // 'Borrador de ejemplo'
}
```

Las escrituras en archivos no se coordinan entre procesos. Usa una base de datos si varios procesos necesitan escribir a la vez.

## Opciones de almacenamiento

- **Navegador** — `localStorage` y `sessionStorage` con suscripciones.
- **Memoria** — `createMemoryStorage` para datos temporales y pruebas.
- **Node.js** — almacenamiento en archivos con escritura explícita mediante `flushStorage`.
- **Frameworks** — adaptadores opcionales para React, Vue y Angular.

Storagera no cifra datos. Para cifrarlos, consulta la [integración con secured-storage](https://github.com/dgerardoflores/storagera/blob/main/docs/usage.md#encrypted-storage-with-secured-storage).

## Documentación

[Benchmark de localStorage](https://github.com/dgerardoflores/storagera/blob/main/docs/benchmarks/localstorage.md)


[Uso](https://github.com/dgerardoflores/storagera/blob/main/docs/usage.md#español) · [Compatibilidad](https://github.com/dgerardoflores/storagera/blob/main/docs/compatibility.md) · [Publicación](https://github.com/dgerardoflores/storagera/blob/main/docs/publishing.md)

## Desarrollo

Requiere Node.js 22.14 o superior y pnpm 12.29.0.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm run test:types
pnpm run test:examples
pnpm run test:docs
```

## Licencia

MIT o Apache-2.0. Implementación original de AJ ONeal. Consulta [LICENSE](https://github.com/dgerardoflores/storagera/blob/main/LICENSE) para los términos de Apache-2.0.
