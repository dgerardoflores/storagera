// Common method contract exercised against both native and emulated Storage.
export function storageContract(storage) {
  storage.clear();
  const result = {};
  const capture = (name, operation) => {
    try { result[name] = operation(); }
    catch (error) { result[name] = error.name; }
  };
  capture('emptyLength', () => storage.length);
  capture('missing', () => storage.getItem('missing'));
  capture('emptyKey', () => storage.key(0));
  capture('getNoArgs', () => storage.getItem());
  capture('setNoArgs', () => storage.setItem());
  capture('setOneArg', () => storage.setItem('a'));
  capture('removeNoArgs', () => storage.removeItem());
  capture('keyNoArgs', () => storage.key());
  capture('symbolKey', () => storage.getItem(Symbol('key')));
  capture('symbolValue', () => storage.setItem('symbol', Symbol('value')));
  storage.setItem('a', 42);
  storage.setItem('b', null);
  storage.setItem('c', undefined);
  capture('number', () => storage.getItem('a'));
  capture('nullValue', () => storage.getItem('b'));
  capture('undefinedValue', () => storage.getItem('c'));
  capture('length', () => storage.length);
  // Key order is implementation-defined.
  const first = storage.key(0);
  capture('first', () => ['a', 'b', 'c'].includes(first));
  capture('wrappedIndex', () => storage.key(2 ** 32) === first);
  capture('keys', () => Array.from({ length: storage.length }, (_, index) => storage.key(index)).sort().join(','));
  capture('outOfRange', () => storage.key(20));
  capture('bigintIndex', () => storage.key(1n));
  storage.setItem('a', 'updated');
  capture('updated', () => storage.getItem('a'));
  storage.removeItem('a');
  capture('removed', () => storage.getItem('a'));
  capture('afterRemove', () => storage.length);
  storage.clear();
  capture('afterClear', () => storage.length);
  return result;
}

export function namedStorageContract(storage) {
  storage.clear();
  storage.theme = 'dark';
  const result = {
    item: storage.getItem('theme'),
    property: storage.theme,
    own: Object.hasOwn(storage, 'theme'),
    keys: Object.keys(storage).sort(),
    descriptor: Object.getOwnPropertyDescriptor(storage, 'theme')?.value,
    length: storage.length
  };
  delete storage.theme;
  result.deleted = storage.getItem('theme');
  storage.setItem('getItem', 'collision');
  result.collisionMethod = typeof storage.getItem;
  result.collisionValue = storage.getItem('getItem');
  storage.clear();
  return result;
}
