import { describe, it, expect, vi, afterEach } from 'vitest'
import { TtlCache } from '../src/lib/cache'

describe('TtlCache', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('stores and retrieves cached values before TTL expires', () => {
    const cache = new TtlCache<string>(10_000)
    cache.set('top:10', 'cached-leaderboard')

    expect(cache.get('top:10')).toBe('cached-leaderboard')
    expect(cache.size).toBe(1)
  })

  it('evicts expired entries once TTL elapses', () => {
    vi.useFakeTimers()
    const cache = new TtlCache<number>(5_000)
    cache.set('votes', 42)

    vi.advanceTimersByTime(4_999)
    expect(cache.get('votes')).toBe(42)

    vi.advanceTimersByTime(2)
    expect(cache.get('votes')).toBeUndefined()
    expect(cache.size).toBe(0)
  })

  it('clears all cached keys on invalidation', () => {
    const cache = new TtlCache<number>(30_000)
    cache.set('top:10', 1)
    cache.set('hardest:10', 2)
    cache.clear()

    expect(cache.get('top:10')).toBeUndefined()
    expect(cache.size).toBe(0)
  })
})
