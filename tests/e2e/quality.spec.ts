import AxeBuilder from '@axe-core/playwright'
import { expect, test } from './fixtures'

const PAGES = ['/', '/privacy']

/** Runs scroll driven animations to their end, so text is judged at its final contrast. */
test.use({ contextOptions: { reducedMotion: 'reduce' } })

for (const path of PAGES) {
  test(`${path} has no accessibility violations`, async ({ page }) => {
    await page.goto(path)
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze()
    expect(violations.map(({ id, nodes }) => [id, nodes.map(({ html }) => html)])).toEqual([])
  })

  test(`${path} never scrolls sideways`, async ({ page, isMobile }) => {
    const widths = isMobile ? [320, 390] : [768, 1024, 1440, 1920]
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(path)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      )
      expect(overflow, `at ${width} pixels`).toBeLessThanOrEqual(0)
    }
  })

  test(`${path} keeps to the writing rules`, async ({ page }) => {
    await page.goto(path)
    const text = await page.locator('body').innerText()
    expect(text).not.toMatch(/[-\u2010-\u2015!;]/)
  })
}

test('everything to tap is big enough for a finger', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Touch targets matter on phones')
  await page.goto('/')
  const small = await page
    .locator(
      'button:visible, main a[class*="button"]:visible, label:has(input[type="checkbox"]):visible'
    )
    .evaluateAll((elements) =>
      elements
        .filter((element) => element.getBoundingClientRect().height < 44)
        .map((element) => element.textContent)
    )
  expect(small).toEqual([])
})

test('nothing moves for someone who asked for less motion', async ({ page }) => {
  await page.goto('/')
  await page.locator('#systems').scrollIntoViewIfNeeded()
  const moving = await page.evaluate(
    () =>
      document
        .getAnimations()
        .filter(({ effect }) => Number(effect?.getComputedTiming().activeDuration) > 50).length
  )
  expect(moving).toBe(0)
})

test('search engines and link previews get what they need', async ({ page, request }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Qaren | AI workflow automation for law firms')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://qaren.ca')
  const image = await page.locator('meta[property="og:image"]').getAttribute('content')
  const preview = await request.get(new URL(image ?? '').pathname)
  expect(preview.headers()['content-type']).toBe('image/png')
  const data = await page.locator('script[type="application/ld+json"]').textContent()
  expect(JSON.parse(data ?? '')['@graph']).toHaveLength(2)
  expect(await (await request.get('/sitemap.xml')).text()).toContain('https://qaren.ca/privacy')
})

test('security headers are on the page, with a new nonce every time', async ({ request }) => {
  const [first, second] = [await request.get('/'), await request.get('/')]
  const policy = first.headers()['content-security-policy']
  expect(policy).toContain("object-src 'none'")
  expect(policy).not.toContain('unsafe')
  expect(policy).not.toBe(second.headers()['content-security-policy'])
  expect(first.headers()).toMatchObject({
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
  })
  expect(first.headers()['strict-transport-security']).toContain('max-age=')
  expect(first.headers()).not.toHaveProperty('x-powered-by')
})

test.describe('a wrong address', () => {
  test.use({ expectedErrors: /404/ })

  test('gives a real 404 with a way home', async ({ page }) => {
    const response = await page.goto('/no/such/page')
    expect(response?.status()).toBe(404)
    await page.getByRole('link', { name: 'Go to the home page' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Qaren does the admin')
  })
})
