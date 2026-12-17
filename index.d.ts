declare class Storage<Strict extends boolean = false> {
  constructor(path?: string | null, options?: { strict?: Strict; ws?: string });
  static create<Strict extends boolean = false>(
    path?: string | null, options?: { strict?: Strict; ws?: string }
  ): Storage<Strict>;
  readonly length: number;
  key(index: number): string | undefined;
  getItem(key: string): Strict extends true ? string | null : unknown;
  setItem(key: string, value?: unknown): void;
  removeItem(key: string): void;
  clear(): void;
  /** Wait for pending file writes and report persistence errors. */
  flush(): Promise<void>;
}
export = Storage;
