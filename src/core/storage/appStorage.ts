const memoryStorage = new Map<string, string>();

export interface KeyValueStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

let customNativeAdapter: KeyValueStorageAdapter | null = null;

/**
 * Optional runtime registration for disk-backed adapters (e.g. MMKV or sync-cached AsyncStorage).
 */
export function registerStorageAdapter(adapter: KeyValueStorageAdapter | null): void {
  customNativeAdapter = adapter;
}

function getBackingStore(): KeyValueStorageAdapter | null {
  if (customNativeAdapter) {
    return customNativeAdapter;
  }
  try {
    // Only inspect browser DOM storage when executing inside a Web browser context
    if (typeof globalThis === 'undefined' || !('document' in globalThis)) {
      return null;
    }
    const maybe = (globalThis as { localStorage?: KeyValueStorageAdapter })
      .localStorage;
    if (
      maybe &&
      typeof maybe.getItem === 'function' &&
      typeof maybe.setItem === 'function'
    ) {
      return maybe;
    }
  } catch {
    // Ignore storage access errors in restricted runtimes
  }
  return null;
}

export const appStorage = {
  getString(key: string): string | null {
    const backing = getBackingStore();
    if (backing) {
      return backing.getItem(key);
    }
    return memoryStorage.get(key) ?? null;
  },

  setString(key: string, value: string): void {
    const backing = getBackingStore();
    if (backing) {
      backing.setItem(key, value);
      return;
    }
    memoryStorage.set(key, value);
  },

  remove(key: string): void {
    const backing = getBackingStore();
    if (backing) {
      backing.removeItem(key);
      return;
    }
    memoryStorage.delete(key);
  },

  getJson<T>(key: string, fallback: T): T {
    const raw = appStorage.getString(key);
    if (!raw) {
      return fallback;
    }
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },

  setJson(key: string, value: unknown): void {
    try {
      appStorage.setString(key, JSON.stringify(value));
    } catch {
      // Ignore non-serializable values
    }
  },
};
