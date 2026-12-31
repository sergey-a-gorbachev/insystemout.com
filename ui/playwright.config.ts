import { defineConfig, devices } from '@playwright/test'

const PORT = 3100
/** Сценарии идут по собранному сайту: сначала npm run build:demo. Два размера: телефон и компьютер. */
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  use: { baseURL: `http://127.0.0.1:${PORT}`, trace: 'retain-on-failure', locale: 'ru-RU', launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined } },
  webServer: { command: 'npm run start:demo', url: `http://127.0.0.1:${PORT}/robots.txt`, env: { PORT: String(PORT) }, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'phone', testMatch: /scenarios\/.*\.spec\.ts/, use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: 'desktop', testMatch: /scenarios\/.*\.spec\.ts/, use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'search', testMatch: /search\.spec\.ts/, use: { ...devices['Desktop Chrome'], javaScriptEnabled: false } },
    { name: 'look', testMatch: /look\.spec\.ts/, use: { ...devices['Desktop Chrome'] } },
    // Меняют общее состояние демо-API, поэтому идут последними и по одному
    { name: 'server', testMatch: /server\.spec\.ts/, workers: 1, fullyParallel: false, dependencies: ['phone', 'desktop', 'search', 'look'], use: { ...devices['Desktop Chrome'] } },
  ],
})
