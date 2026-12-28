interface Window {
  count: number
  endsAt: number
}

export interface RateLimiter {
  allow(key: string, now?: number): boolean
}

/** Fixed window limiter for the single website process. Bounded, so a flood of addresses cannot grow it. */
export function createRateLimiter(options: {
  limit: number
  windowMs: number
  maxKeys: number
}): RateLimiter {
  const windows = new Map<string, Window>()

  return {
    allow(key, now = Date.now()) {
      const current = windows.get(key)
      if (current && current.endsAt > now) {
        current.count += 1
        return current.count <= options.limit
      }

      windows.delete(key)
      if (windows.size >= options.maxKeys) {
        const oldest = windows.keys().next().value
        if (oldest !== undefined) windows.delete(oldest)
      }
      windows.set(key, { count: 1, endsAt: now + options.windowMs })
      return true
    },
  }
}
