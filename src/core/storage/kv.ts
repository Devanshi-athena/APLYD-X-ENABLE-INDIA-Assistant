/**
 * Small synchronous key-value store for settings (read before first paint,
 * so there is no flash of wrong language or text size).
 * Larger data lives in IndexedDB (src/data/db.ts).
 */
const PREFIX = 'assist.';

export const kv = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
    } catch {
      return fallback;
    }
  },
  set<T>(key: string, value: T): void {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  },
  dump(): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(PREFIX)) out[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k)!);
    }
    return out;
  },
  restore(data: Record<string, unknown>): void {
    for (const [k, v] of Object.entries(data)) localStorage.setItem(PREFIX + k, JSON.stringify(v));
  },
  clear(): void {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  },
};
