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
  isStorageWrapper: () => isStorageWrapper,
  linkStorage: () => linkStorage,
  notifyStorage: () => notifyStorage,
  subscribeStorage: () => subscribeStorage
});
module.exports = __toCommonJS(stdin_exports);
const aliases = /* @__PURE__ */ new WeakMap();
const targets = /* @__PURE__ */ new WeakMap();
const listeners = /* @__PURE__ */ new WeakMap();
function linkStorage(wrapper, storage, target) {
  aliases.set(wrapper, storage);
  targets.set(storage, target);
}
function isStorageWrapper(storage) {
  return aliases.has(storage);
}
function notifyStorage(storage, key) {
  const area = aliases.get(storage) ?? storage;
  for (const listener of [...listeners.get(area) ?? []]) {
    try {
      listener({ key });
    } catch {
    }
  }
}
function subscribeStorage(storage, listener) {
  if (!storage || typeof listener !== "function") throw new TypeError("Storage and listener are required.");
  const area = aliases.get(storage) ?? storage;
  const target = targets.has(area) ? targets.get(area) : globalThis.window;
  let group = listeners.get(area);
  if (!group) {
    group = /* @__PURE__ */ new Set();
    listeners.set(area, group);
  }
  const current = group;
  const callback = (
    /** @param {StorageChange} event */
    (event) => listener(event)
  );
  function onStorage(event) {
    const change = (
      /** @type {StorageEvent} */
      event
    );
    if (change.storageArea === area) callback({ key: change.key });
  }
  target?.addEventListener("storage", onStorage);
  current.add(callback);
  return () => {
    current.delete(callback);
    target?.removeEventListener("storage", onStorage);
  };
}
