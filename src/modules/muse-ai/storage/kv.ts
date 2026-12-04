/**
 * Minimal namespaced key-value store on IndexedDB (no dependency).
 * Falls back to memory when IndexedDB is unavailable (private mode, old browsers, tests),
 * so the assistant keeps working; it just forgets between reloads.
 */
export class KeyValueStore {
  private dbPromise: Promise<IDBDatabase | null> | null = null;
  private readonly memory = new Map<string, unknown>();

  constructor(private readonly dbName: string) {}

  private open(): Promise<IDBDatabase | null> {
    if (this.dbPromise) return this.dbPromise;
    this.dbPromise = new Promise((resolve) => {
      if (typeof indexedDB === 'undefined') return resolve(null);
      try {
        const request = indexedDB.open(this.dbName, 1);
        request.onupgradeneeded = () => request.result.createObjectStore('kv');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
        request.onblocked = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    return this.dbPromise;
  }

  private async run<T>(mode: IDBTransactionMode, op: (store: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
    const db = await this.open();
    if (!db) return undefined;
    return new Promise((resolve) => {
      try {
        const request = op(db.transaction('kv', mode).objectStore('kv'));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(undefined);
      } catch {
        resolve(undefined);
      }
    });
  }

  async get<T>(key: string): Promise<T | undefined> {
    const value = await this.run<T>('readonly', (store) => store.get(key) as IDBRequest<T>);
    return value === undefined ? (this.memory.get(key) as T | undefined) : value;
  }

  async set(key: string, value: unknown): Promise<void> {
    this.memory.set(key, value);
    await this.run('readwrite', (store) => store.put(value, key));
  }

  async delete(key: string): Promise<void> {
    this.memory.delete(key);
    await this.run('readwrite', (store) => store.delete(key));
  }

  async clear(): Promise<void> {
    this.memory.clear();
    await this.run('readwrite', (store) => store.clear());
  }
}
