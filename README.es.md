<div align="center">
  <img src="https://raw.githubusercontent.com/dgerardoflores/storagera/main/.github/storagera-logo.png" width="112" alt="Logotipo de Storagera">
  <p><a href="https://github.com/dgerardoflores/storagera/blob/main/README.md">English</a> · Español</p>
  <h1>Storagera</h1>
  <p>Estado reactivo independiente del framework, con suscripciones y adaptadores para React, Vue y Angular.</p>
</div>

## Instalación

Este README describe la API 4.x prevista. La versión actual en npm es 3.x.

```sh
npm install @gerardofloresdev/storagera@^4
```

## Inicio rápido

```js
import { createReactiveStore } from '@gerardofloresdev/storagera';

const counter = createReactiveStore(0);
const unsubscribe = counter.subscribe(() => console.log(counter.getSnapshot()));
counter.update(n => n + 1); // Muestra 1
unsubscribe();
counter.reset(); // Restaura 0
```

## API

El store mantiene un valor en memoria. `set(value)` lo reemplaza, `update(fn)` calcula un valor nuevo y `reset()` restaura el inicial. `subscribe(listener)` devuelve una función para cancelar la suscripción. Los cambios se comparan con `Object.is`.

Trata los objetos como inmutables y reemplázalos al actualizar. Para renderizado en servidor, crea un store por solicitud y usa el mismo valor inicial durante la hidratación. El snapshot del servidor es el valor inicial.

## Frameworks

```jsx
import { useReactiveValue } from '@gerardofloresdev/storagera/react';

function Counter({ store }) {
  const [count, setCount] = useReactiveValue(store);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

Vue expone una ref de solo lectura y libera la suscripción al destruir su ámbito.

```js
import { useReactiveValue } from '@gerardofloresdev/storagera/vue';
// Dentro de setup(), con un store de la aplicación:
const { value, set, reset } = useReactiveValue(store);
```

Angular expone una señal de solo lectura. Llama al adaptador en un contexto de inyección.

```ts
import { injectReactiveSignal } from '@gerardofloresdev/storagera/angular';
// En un inicializador de campo del componente:
const state = injectReactiveSignal(store);
state.value();
```

## Desarrollo

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm test
pnpm run test:types
```

## Licencia

MIT o Apache-2.0. Consulta [LICENSE](LICENSE) para los términos de Apache-2.0 y la atribución del código fuente.
