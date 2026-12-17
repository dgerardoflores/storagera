export interface StorageLike {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  clear(): void;
}
export interface StorageChange { key: string | null }
export interface StorageStore {
  getSnapshot(): string | null;
  getServerSnapshot(): null;
  subscribe(listener: () => void): () => void;
  set(value: string): void;
  remove(): void;
}
export declare function createObservableStorage(storage: StorageLike, eventTarget?: EventTarget | null): StorageLike;
export declare function subscribeStorage(storage: StorageLike, listener: (event: StorageChange) => void): () => void;
export declare function createMemoryStorage(): StorageLike;
export declare function getNativeBrowserStorage(kind?: 'localStorage' | 'sessionStorage'): Storage;
export declare function getBrowserStorage(kind?: 'localStorage' | 'sessionStorage'): Storage;
export declare function createStorageStore(storage: StorageLike, key: string): StorageStore;
declare const BrowserStorage: {
  new (kind?: 'localStorage' | 'sessionStorage' | null): StorageLike;
  (kind?: 'localStorage' | 'sessionStorage' | null): StorageLike;
  create(kind?: 'localStorage' | 'sessionStorage' | null): StorageLike;
};
export default BrowserStorage;
