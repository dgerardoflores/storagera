# Compatibility / Compatibilidad

## Runtime / Entorno

Node.js 22.14 or newer is required. CI covers 22.14, 22, 24 and 26. The Node entry is the legacy file-backed constructor. Browser bundlers resolve the browser entry. Explicit subpaths work in both environments where applicable.

Se requiere Node.js 22.14 o superior. CI cubre 22.14, 22, 24 y 26. La entrada de Node usa el constructor heredado con archivos. Los empaquetadores de navegador resuelven la entrada web.

## Browser storage / Almacenamiento del navegador

~~~js
import { getBrowserStorage, createStorageStore } from '@gerardofloresdev/storagera/browser';

try {
  const storage = getBrowserStorage('localStorage');
  const theme = createStorageStore(storage, 'theme');
  theme.set('dark');
} catch (error) {
  // Handle blocked storage or quota errors in the application.
  // Maneja restricciones o falta de espacio en la aplicación.
  console.error(error.name);
}
~~~

Storage is accessed on the client. Native storage may be blocked or full. Use `getNativeBrowserStorage` from `/native` for the actual browser object. Stores report writes made through the store on the same page. Use `createObservableStorage` and `subscribeStorage` to observe writes through a wrapper. Direct native writes on the same page do not emit events.

Accede al almacenamiento en el cliente. Puede estar bloqueado o lleno. Usa `getNativeBrowserStorage` desde `/native` para obtener el objeto real. El wrapper observable solo notifica escrituras hechas mediante él en la misma página.

## Node files / Archivos en Node

~~~js
const Storage = require('@gerardofloresdev/storagera');

async function save() {
  try {
    const storage = new Storage('./db.json', { strict: true });
    storage.setItem('theme', 'dark');
    await Storage.flushStorage(storage);
  } catch (error) {
    console.error('Storage error / Error de almacenamiento:', error.message);
    process.exitCode = 1;
  }
}
save();
~~~

Invalid JSON causes the constructor to throw. Keep a backup before repairing a file. Writes use a temporary file and rename. Separate processes using the same file are not coordinated. Do not use this backend for concurrent writers.

El JSON inválido provoca un error al abrir. Conserva una copia antes de reparar el archivo. Las escrituras usan un archivo temporal y renombrado. Los procesos independientes no se coordinan.

## Migration / Migración

To retain imports from `@gerardofloresdev/dom-storage`, install Storagera as an alias.

Para conservar los imports de `@gerardofloresdev/dom-storage`, instala Storagera mediante un alias.

~~~sh
pnpm add @gerardofloresdev/dom-storage@npm:@gerardofloresdev/storagera
~~~

The original upstream package is maintained separately. Test the legacy behavior before switching, especially non-string values and direct property access. For encryption, see the `secured-storage` example in the README. Neither storage wrapper encrypts data by itself.

El paquete original se mantiene por separado. Prueba los valores que no son texto y el acceso por propiedades antes de migrar. El README incluye un ejemplo con `secured-storage`. Estas utilidades no cifran datos por sí solas.
