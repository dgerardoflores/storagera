export interface StorageLike {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  clear(): void;
}
export interface StorageChange { key: string | null }
export interface ObservableStorage extends StorageLike {
  subscribe(listener: (event: StorageChange) => void): () => void;
}
export interface StorageStore {
  getSnapshot(): string | null;
  getServerSnapshot(): null;
  subscribe(listener: () => void): () => void;
  set(value: string): void;
  remove(): void;
}
export declare function createObservableStorage(storage: StorageLike, eventTarget?: EventTarget | null): ObservableStorage;
export declare function createMemoryStorage(): ObservableStorage;
export declare function getNativeBrowserStorage(kind?: 'localStorage' | 'sessionStorage'): Storage;
export declare function getBrowserStorage(kind?: 'localStorage' | 'sessionStorage'): ObservableStorage;
export declare function createStorageStore(storage: ObservableStorage, key: string): StorageStore;
declare const BrowserStorage: {
  new (kind?: 'localStorage' | 'sessionStorage' | null): ObservableStorage;
  (kind?: 'localStorage' | 'sessionStorage' | null): ObservableStorage;
  create(kind?: 'localStorage' | 'sessionStorage' | null): ObservableStorage;
};
export default BrowserStorage;
