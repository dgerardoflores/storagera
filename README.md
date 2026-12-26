<div align="center">
  <img src="https://raw.githubusercontent.com/dgerardoflores/storagera/main/.github/storagera-logo.png" width="112" alt="Storagera logo">
  <p>English · <a href="https://github.com/dgerardoflores/storagera/blob/main/README.es.md">Español</a></p>
  <h1>Storagera</h1>
  <p>Framework-independent reactive state with subscriptions and React, Vue and Angular adapters.</p>
</div>

## Install

This README describes the upcoming 4.x API. The current npm release is 3.x.

```sh
npm install @gerardofloresdev/storagera@^4
```

## Quick start

```js
import { createReactiveStore } from '@gerardofloresdev/storagera';

const counter = createReactiveStore(0);
const unsubscribe = counter.subscribe(() => console.log(counter.getSnapshot()));
counter.update(n => n + 1); // Logs 1
unsubscribe();
counter.reset(); // Restores 0
```

## API

A store holds a value in memory. `set(value)` replaces it, `update(fn)` computes a new value, and `reset()` restores the initial value. `subscribe(listener)` returns a cleanup function. Changes are compared using `Object.is`.

Treat object values as immutable and replace them when updating. For server rendering, create a store per request and use the same initial value during hydration. The server snapshot is the initial value.

## Frameworks

```jsx
import { useReactiveValue } from '@gerardofloresdev/storagera/react';

function Counter({ store }) {
  const [count, setCount] = useReactiveValue(store);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

Vue exposes a readonly ref and cleans up with its owning scope.

```js
import { useReactiveValue } from '@gerardofloresdev/storagera/vue';
// Inside setup(), with a store provided by the application:
const { value, set, reset } = useReactiveValue(store);
```

Angular exposes a readonly signal. Call it in an injection context.

```ts
import { injectReactiveSignal } from '@gerardofloresdev/storagera/angular';
// In a component field initializer, with a store provided by the application:
const state = injectReactiveSignal(store);
state.value();
```

## Development

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm test
pnpm run test:types
```

## License

MIT or Apache-2.0. See [LICENSE](LICENSE) for Apache-2.0 terms and attribution in the source.
