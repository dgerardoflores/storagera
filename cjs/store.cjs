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
  createStorageStore: () => createStorageStore
});
module.exports = __toCommonJS(stdin_exports);
var import_changes = require("./changes.cjs");
function createStorageStore(storage, key) {
  if (!storage || typeof storage.getItem !== "function" || typeof storage.setItem !== "function" || typeof storage.removeItem !== "function") throw new TypeError("A Storage-compatible object is required.");
  const wrapped = (0, import_changes.isStorageWrapper)(storage);
  key = String(key);
  return {
    getSnapshot: () => storage.getItem(key),
    getServerSnapshot: () => null,
    subscribe: (listener) => (0, import_changes.subscribeStorage)(storage, (event) => {
      if (event.key === null || event.key === key) listener();
    }),
    set: (value) => {
      const previous = storage.getItem(key);
      storage.setItem(key, value);
      if (!wrapped && previous !== String(value)) (0, import_changes.notifyStorage)(storage, key);
    },
    remove: () => {
      const previous = storage.getItem(key);
      storage.removeItem(key);
      if (!wrapped && previous !== null) (0, import_changes.notifyStorage)(storage, key);
    }
  };
}
