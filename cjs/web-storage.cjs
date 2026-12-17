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
  createMemoryWebStorage: () => createMemoryWebStorage
});
module.exports = __toCommonJS(stdin_exports);
const areas = /* @__PURE__ */ new WeakMap();
function area(receiver) {
  const data = areas.get(receiver);
  if (!data) throw new TypeError("Illegal invocation");
  return data;
}
function stringValue(value) {
  return `${value}`;
}
class MemoryWebStorage {
  get length() {
    return area(this).size;
  }
  /** @param {number} index */
  key(index) {
    if (!arguments.length) throw new TypeError("key requires an index");
    const data = area(this);
    return [...data.keys()][+index >>> 0] ?? null;
  }
  /** @param {string} key */
  getItem(key) {
    if (!arguments.length) throw new TypeError("getItem requires a key");
    const data = area(this);
    return data.get(stringValue(key)) ?? null;
  }
  /** @param {string} key @param {string} value */
  setItem(key, value) {
    if (arguments.length < 2) throw new TypeError("setItem requires a key and value");
    const data = area(this);
    data.set(stringValue(key), stringValue(value));
  }
  /** @param {string} key */
  removeItem(key) {
    if (!arguments.length) throw new TypeError("removeItem requires a key");
    const data = area(this);
    data.delete(stringValue(key));
  }
  clear() {
    area(this).clear();
  }
}
for (const name of ["length", "key", "getItem", "setItem", "removeItem", "clear"]) {
  Object.defineProperty(MemoryWebStorage.prototype, name, { enumerable: true });
}
Object.defineProperty(MemoryWebStorage, "name", { value: "Storage" });
Object.defineProperty(MemoryWebStorage.prototype, Symbol.toStringTag, {
  value: "Storage",
  configurable: true
});
function createMemoryWebStorage() {
  const target = new MemoryWebStorage();
  const data = /* @__PURE__ */ new Map();
  const proxy = new Proxy(target, {
    get(object, key, receiver) {
      if (typeof key === "string" && !Reflect.has(object, key)) return data.get(key);
      return Reflect.get(object, key, receiver);
    },
    set(object, key, value, receiver) {
      if (typeof key !== "string") return Reflect.set(object, key, value, receiver);
      if (key === "length" && !Object.prototype.hasOwnProperty.call(object, key)) return false;
      data.set(key, stringValue(value));
      return true;
    },
    has(object, key) {
      return Reflect.has(object, key) || typeof key === "string" && data.has(key);
    },
    ownKeys(object) {
      return [...Reflect.ownKeys(object), ...[...data.keys()].filter((key) => !Reflect.has(object, key))];
    },
    getOwnPropertyDescriptor(object, key) {
      const own = Reflect.getOwnPropertyDescriptor(object, key);
      if (own) return own;
      if (typeof key === "string" && !Reflect.has(object, key) && data.has(key)) {
        return { value: data.get(key), writable: true, enumerable: true, configurable: true };
      }
    },
    deleteProperty(object, key) {
      if (Reflect.has(object, key) && !Object.prototype.hasOwnProperty.call(object, key)) return true;
      if (typeof key === "string" && data.has(key)) return data.delete(key);
      return Reflect.deleteProperty(object, key);
    },
    defineProperty(object, key, descriptor) {
      if (typeof key !== "string") return Reflect.defineProperty(object, key, descriptor);
      if (key === "length" || "get" in descriptor || "set" in descriptor || descriptor.configurable === false || descriptor.enumerable === false || descriptor.writable === false) return false;
      data.set(key, stringValue(descriptor.value));
      return true;
    },
    preventExtensions() {
      return false;
    }
  });
  areas.set(proxy, data);
  return (
    /** @type {Storage} */
    /** @type {unknown} */
    proxy
  );
}
