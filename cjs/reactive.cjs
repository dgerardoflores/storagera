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
  createReactiveStore: () => createReactiveStore
});
module.exports = __toCommonJS(stdin_exports);
function createReactiveStore(initialValue) {
  const initial = arguments.length ? initialValue : null;
  let value = initial;
  const listeners = /* @__PURE__ */ new Set();
  function set(next) {
    if (Object.is(value, next)) return;
    value = next;
    for (const listener of [...listeners]) listener();
  }
  return {
    getSnapshot: () => value,
    getServerSnapshot: () => initial,
    subscribe(listener) {
      if (typeof listener !== "function") throw new TypeError("A listener is required.");
      const subscription = () => listener();
      listeners.add(subscription);
      return () => listeners.delete(subscription);
    },
    set,
    update(updater) {
      set(updater(value));
    },
    reset() {
      set(initial);
    }
  };
}
