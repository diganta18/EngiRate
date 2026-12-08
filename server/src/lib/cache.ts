interface CacheEntry<T> {
  value: T
  expiresAt: number
}

/**
 * Lightweight bounded in-memory TTL cache for read-heavy endpoints.
 */
export class TtlCache<T = unknown> {
  private store = new Map<string, CacheEntry<T>>()

  constructor(private readonly defaultTtlMs: number = 30_000) {}

  get(key: string): T | undefined {
    const entry = this.store.get(key)
    if (!entry) return undefined
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key)
      return undefined
    }
    return entry.value
  }

  set(key: string, value: T, ttlMs: number = this.defaultTtlMs): void {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlMs,
    })
  }

  clear(): void {
    this.store.clear()
  }

  get size(): number {
    return this.store.size
  }
}

export const chartsCache = new TtlCache<unknown>(30_000)
