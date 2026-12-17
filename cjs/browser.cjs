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
  createObservableStorage: () => import_observable2.createObservableStorage,
  createStorageStore: () => import_store.createStorageStore,
  default: () => stdin_default,
  getBrowserStorage: () => getBrowserStorage,
  getNativeBrowserStorage: () => import_native.getNativeBrowserStorage,
  subscribeStorage: () => import_changes.subscribeStorage
});
module.exports = __toCommonJS(stdin_exports);
var import_observable = require("./observable.cjs");
var import_observable2 = require("./observable.cjs");
var import_changes = require("./changes.cjs");
var import_native = require("./native.cjs");
var import_store = require("./store.cjs");
function createMemoryStorage() {
  const data = /* @__PURE__ */ new Map();
  return (0, import_observable.createObservableStorage)({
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
  return (0, import_native.getNativeBrowserStorage)(kind);
}
function BrowserStorage(kind = "localStorage") {
  return kind === null ? createMemoryStorage() : getBrowserStorage(kind);
}
var stdin_default = /* @__PURE__ */ Object.assign(BrowserStorage, { create: BrowserStorage });
