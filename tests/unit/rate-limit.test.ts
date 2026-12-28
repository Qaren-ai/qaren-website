import { expect, it } from 'vitest'
import { createRateLimiter } from '@/lib/rate-limit'

const options = { limit: 2, windowMs: 1_000, maxKeys: 2 }

it('blocks above the limit, per visitor, until the window ends', () => {
  const limiter = createRateLimiter(options)
  expect([limiter.allow('a', 0), limiter.allow('a', 1), limiter.allow('a', 2)]).toEqual([
    true,
    true,
    false,
  ])
  expect(limiter.allow('b', 2)).toBe(true)
  expect(limiter.allow('a', 1_000)).toBe(true)
})

it('does not extend a block when a blocked visitor keeps trying', () => {
  const limiter = createRateLimiter(options)
  for (let now = 0; now < 1_000; now += 100) limiter.allow('a', now)
  expect(limiter.allow('a', 1_000)).toBe(true)
})

it('drops the oldest visitor instead of growing past its cap', () => {
  const limiter = createRateLimiter(options)
  limiter.allow('a', 0)
  limiter.allow('a', 0)
  limiter.allow('b', 0)
  limiter.allow('c', 0)
  expect(limiter.allow('a', 1)).toBe(true)
})
