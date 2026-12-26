// A synchronous, in-memory reactive store. Persistence is supplied by applications.
export function createReactiveStore(initialValue) {
  const initial = arguments.length ? initialValue : null;
  let value = initial;
  const listeners = new Set();
  function set(next) {
    if (Object.is(value, next)) return;
    value = next;
    for (const listener of [...listeners]) listener();
  }
  return {
    getSnapshot: () => value,
    getServerSnapshot: () => initial,
    subscribe(listener) {
      if (typeof listener !== 'function') throw new TypeError('A listener is required.');
      const subscription = () => listener();
      listeners.add(subscription);
      return () => listeners.delete(subscription);
    },
    set,
    update(updater) { set(updater(value)); },
    reset() { set(initial); }
  };
}
