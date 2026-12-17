// Original DOM Storage implementation copyright 2012–2018 AJ ONeal.
// Dual-licensed MIT or Apache-2.0. See LICENSE.
'use strict';

const fs = require('node:fs');
const { randomUUID } = require('node:crypto');
const states = new WeakMap();

function stateOf(storage) {
  const state = states.get(storage);
  if (!state) throw new TypeError('Invalid Storage receiver');
  return state;
}

async function replaceFile(path, contents) {
  const temporary = path + '.' + process.pid + '.' + randomUUID() + '.tmp';
  let handle;
  let created = false;
  try {
    handle = await fs.promises.open(temporary, 'wx', 0o600);
    created = true;
    await handle.writeFile(contents, 'utf8');
    await handle.sync();
    await handle.close();
    handle = null;
    await fs.promises.rename(temporary, path);
  } finally {
    if (handle) await handle.close().catch(() => {});
    if (created) await fs.promises.unlink(temporary).catch(() => {});
  }
}

function schedule(state) {
  if (!state.path || state.writing || state.saved === state.version) return;
  state.error = null;
  state.writing = (async () => {
    // Coalesce synchronous changes before serializing.
    await Promise.resolve();
    while (state.saved !== state.version) {
      const version = state.version;
      const contents = JSON.stringify(Object.fromEntries(state.data), null, state.ws);
      await replaceFile(state.path, contents);
      state.saved = version;
    }
  })().catch(error => { state.error = error; }).finally(() => {
    state.writing = null;
    if (!state.error && state.saved !== state.version) schedule(state);
  });
}

function changed(state) {
  state.version++;
  if (state.path) schedule(state);
}

function Storage(path, opts = {}) {
  if (!(this instanceof Storage)) throw new TypeError('Use new Storage()');
  opts = opts || {};
  const data = new Map();
  if (path != null && path !== '') {
    let contents;
    try { contents = fs.readFileSync(path, 'utf8'); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
    if (contents !== undefined) {
      const parsed = JSON.parse(contents);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new TypeError('Storage file must contain a JSON object');
      }
      for (const [key, value] of Object.entries(parsed)) data.set(key, value);
    }
  }
  const state = { data, path, strict: !!opts.strict, ws: opts.ws || '  ',
    version: 0, saved: 0, writing: null, error: null };
  const proxy = new Proxy(this, {
    get(target, key, receiver) {
      if (typeof key === 'string' && !Reflect.has(target, key)) return data.get(key);
      return Reflect.get(target, key, receiver);
    },
    set(target, key, value, receiver) {
      if (typeof key !== 'string') return Reflect.set(target, key, value, receiver);
      if (key === 'length' && !Object.prototype.hasOwnProperty.call(target, key)) return false;
      data.set(key, value);
      changed(state);
      return true;
    },
    has(target, key) { return Reflect.has(target, key) || (typeof key === 'string' && data.has(key)); },
    ownKeys(target) {
      return [...Reflect.ownKeys(target), ...[...data.keys()].filter(key => !Reflect.has(target, key))];
    },
    getOwnPropertyDescriptor(target, key) {
      const own = Reflect.getOwnPropertyDescriptor(target, key);
      if (own) return own;
      if (typeof key === 'string' && !Reflect.has(target, key) && data.has(key)) {
        return { value: data.get(key), writable: true, enumerable: true, configurable: true };
      }
    },
    deleteProperty(target, key) {
      if (typeof key === 'string' && data.delete(key)) { changed(state); return true; }
      return Reflect.deleteProperty(target, key);
    },
    defineProperty(target, key, descriptor) {
      // Virtual entries must remain configurable and cannot replace methods.
      if (typeof key !== 'string') return Reflect.defineProperty(target, key, descriptor);
      if (Reflect.has(target, key) || 'get' in descriptor || 'set' in descriptor ||
          descriptor.configurable !== true || descriptor.enumerable === false ||
          descriptor.writable === false) return false;
      data.set(key, descriptor.value);
      changed(state);
      return true;
    },
    preventExtensions() { return false; }
  });
  states.set(this, state);
  states.set(proxy, state);
  return proxy;
}

Storage.prototype.getItem = function (key) {
  if (!arguments.length) throw new TypeError('getItem requires a key');
  const state = stateOf(this);
  key = String(key);
  if (!state.data.has(key)) return null;
  const value = state.data.get(key);
  return state.strict ? String(value) : value;
};

Storage.prototype.setItem = function (key, value) {
  if (arguments.length < 2) throw new TypeError('setItem requires a key and value');
  const state = stateOf(this);
  state.data.set(String(key), state.strict ? `${value}` : value === undefined ? null : value);
  changed(state);
};

Storage.prototype.removeItem = function (key) {
  if (!arguments.length) throw new TypeError('removeItem requires a key');
  const state = stateOf(this);
  if (state.data.delete(String(key))) changed(state);
};

Storage.prototype.clear = function () {
  const state = stateOf(this);
  if (state.data.size) { state.data.clear(); changed(state); }
};

Storage.prototype.key = function (index) {
  if (!arguments.length) throw new TypeError('key requires an index');
  return [...stateOf(this).data.keys()][(+index) >>> 0] ?? null;
};

Object.defineProperty(Storage.prototype, 'length', {
  get() { return stateOf(this).data.size; }
});

// Wait for pending writes and surface any filesystem or serialization error.
Storage.flushStorage = async function (storage) {
  const state = stateOf(storage);
  while (state.writing) await state.writing;
  if (state.error) throw state.error;
};

Object.defineProperty(Storage, 'create', {
  value(path, opts) { return new Storage(path, opts); }
});

module.exports = Storage;
