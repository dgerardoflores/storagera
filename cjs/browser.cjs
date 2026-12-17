var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var stdin_exports = {};
__export(stdin_exports, {
  createMemoryStorage: () => createMemoryStorage,
  createObservableStorage: () => createObservableStorage,
  createStorageStore: () => import_store.createStorageStore,
  default: () => stdin_default,
  getBrowserStorage: () => getBrowserStorage,
  getNativeBrowserStorage: () => import_native.getNativeBrowserStorage
});
module.exports = __toCommonJS(stdin_exports);
var import_native = require("./native.cjs");
var import_store = require("./store.cjs");
function domString(value) {
  if (typeof value === "symbol") throw new TypeError("Cannot convert a Symbol to a DOMString.");
  return String(value);
}
const wrappers = /* @__PURE__ */ new WeakMap();
function createObservableStorage(storage, eventTarget = globalThis.window) {
  if (!storage || !["getItem", "setItem", "removeItem", "clear", "key"].every(
    (name) => typeof storage[
      /** @type {keyof StorageLike} */
      name
    ] === "function"
  )) throw new TypeError("A Storage-compatible object is required.");
  const existing = wrappers.get(storage);
  if (existing) return existing;
  const listeners = /* @__PURE__ */ new Set();
  function emit(key) {
    for (const listener of [...listeners]) {
      try {
        listener({ key });
      } catch {
      }
    }
  }
  function onStorage(event) {
    const change = (
      /** @type {StorageEvent} */
      event
    );
    if (change.storageArea === storage) emit(change.key);
  }
  const observable = {
    get length() {
      return storage.length;
    },
    key(index) {
      if (arguments.length < 1) throw new TypeError("key requires an index.");
      return storage.key(index);
    },
    getItem(key) {
      if (arguments.length < 1) throw new TypeError("getItem requires a key.");
      return storage.getItem(domString(key));
    },
    setItem(key, value) {
      if (arguments.length < 2) throw new TypeError("setItem requires a key and value.");
      key = domString(key);
      value = domString(value);
      const previous = storage.getItem(key);
      storage.setItem(key, value);
      if (previous !== value) emit(key);
    },
    removeItem(key) {
      if (arguments.length < 1) throw new TypeError("removeItem requires a key.");
      key = domString(key);
      const previous = storage.getItem(key);
      storage.removeItem(key);
      if (previous !== null) emit(key);
    },
    clear() {
      const hadItems = storage.length > 0;
      storage.clear();
      if (hadItems) emit(null);
    },
    subscribe(listener) {
      if (typeof listener !== "function") throw new TypeError("A listener is required.");
      const callback = (
        /** @param {StorageChange} event */
        (event) => listener(event)
      );
      if (!listeners.size) eventTarget?.addEventListener("storage", onStorage);
      listeners.add(callback);
      return () => {
        listeners.delete(callback);
        if (!listeners.size) eventTarget?.removeEventListener("storage", onStorage);
      };
    }
  };
  wrappers.set(storage, observable);
  wrappers.set(observable, observable);
  return observable;
}
function createMemoryStorage() {
  const data = /* @__PURE__ */ new Map();
  return createObservableStorage({
    get length() {
      return data.size;
    },
    key(index) {
      return [...data.keys()][+index >>> 0] ?? null;
    },
    getItem(key) {
      return data.get(String(key)) ?? null;
    },
    setItem(key, value) {
      data.set(String(key), String(value));
    },
    removeItem(key) {
      data.delete(String(key));
    },
    clear() {
      data.clear();
    }
  }, null);
}
function getBrowserStorage(kind = "localStorage") {
  return createObservableStorage((0, import_native.getNativeBrowserStorage)(kind), globalThis.window);
}
function BrowserStorage(kind = "localStorage") {
  return kind === null ? createMemoryStorage() : getBrowserStorage(kind);
}
var stdin_default = /* @__PURE__ */ Object.assign(BrowserStorage, { create: BrowserStorage });
