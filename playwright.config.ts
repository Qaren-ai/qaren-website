import { defineConfig, devices } from '@playwright/test'
import { INBOX_PORT } from './tests/e2e/support/inbox'

/** Set to test something already running, such as the container CI is about to deploy. */
const external = process.env.PLAYWRIGHT_BASE_URL
const baseURL = external ?? 'http://127.0.0.1:3410'

const inbox = {
  command: 'node tests/e2e/support/inbox-server.mjs',
  url: `http://127.0.0.1:${INBOX_PORT}/`,
  env: { INBOX_PORT: String(INBOX_PORT) },
}

const site = {
  command: 'node scripts/start-standalone.mjs',
  url: `${baseURL}/api/health`,
  env: {
    PORT: '3410',
    KEEP_ALIVE_TIMEOUT: '65000',
    RESEND_API_URL: `http://127.0.0.1:${INBOX_PORT}/emails`,
    RESEND_API_KEY: 'test',
    DEMO_REQUEST_FROM: 'website@example.test',
    DEMO_REQUEST_TO: 'demos@example.test',
  },
}

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  timeout: 60_000,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: external ? [inbox] : [inbox, site],
  projects: [
    { name: 'desktop-chromium', use: devices['Desktop Chrome'] },
    { name: 'desktop-firefox', use: devices['Desktop Firefox'] },
    { name: 'desktop-webkit', use: devices['Desktop Safari'] },
    { name: 'mobile-chromium', use: devices['Pixel 7'] },
    { name: 'mobile-webkit', use: devices['iPhone 15'] },
  ],
})
