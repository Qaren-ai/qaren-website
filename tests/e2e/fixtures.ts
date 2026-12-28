import { randomInt } from 'node:crypto'
import { test as base, expect } from '@playwright/test'

/**
 * Every test fails on a console error, an uncaught exception or a request the page could not
 * load, and comes from its own address so tests do not share a rate limit.
 */
export const test = base.extend<{ expectedErrors: RegExp | null; guard: void }>({
  expectedErrors: [null, { option: true }],
  extraHTTPHeaders: async ({}, provide) => {
    const octet = () => randomInt(1, 255)
    await provide({ 'x-real-ip': `10.${octet()}.${octet()}.${octet()}` })
  },
  guard: [
    async ({ page, expectedErrors }, provide) => {
      const problems: string[] = []
      page.on('console', (message) => {
        if (message.type() === 'error') problems.push(`console: ${message.text()}`)
      })
      page.on('pageerror', (error) => problems.push(`exception: ${error.message}`))
      page.on('response', (response) => {
        if (response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`)
      })
      await provide()
      expect(problems.filter((text) => !expectedErrors?.test(text))).toEqual([])
    },
    { auto: true },
  ],
})

export { expect }
