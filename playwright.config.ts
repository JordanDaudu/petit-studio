import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, devices } from '@playwright/test'
const firefoxData = resolve('.artifacts/firefox-home')
if (process.platform === 'darwin') mkdirSync(firefoxData, { recursive: true })
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: process.env.CI ? 3 : 4,
  retries: 0,
  reporter: 'list',
  timeout: 35000,
  use: {
    baseURL: 'http://127.0.0.1:4173/petit-studio/',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'pnpm preview --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/petit-studio/',
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'Chromium', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'Firefox',
      use: {
        ...devices['Desktop Firefox'],
        launchOptions:
          process.platform === 'darwin'
            ? { env: { CFFIXED_USER_HOME: firefoxData } }
            : {},
      },
    },
    { name: 'WebKit', use: { ...devices['Desktop Safari'] } },
  ],
})
