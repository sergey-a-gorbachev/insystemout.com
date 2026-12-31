import { defineConfig, devices } from '@playwright/test'

const PORT = 3100
const SCENARIOS = /scenarios\/.*\.spec\.ts/
const LOOK = [/look\.spec\.ts/, /components\.spec\.ts/, /design\.spec\.ts/]
/** Без хинтинга буквы имеют ту же ширину, что на macOS и телефонах */
const chrome = { ...devices['Desktop Chrome'], launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--font-render-hinting=none'] } }

/** Сценарии идут по собранному сайту: сначала npm run build:demo */
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  use: { baseURL: `http://127.0.0.1:${PORT}`, trace: 'retain-on-failure', locale: 'ru-RU' },
  webServer: { command: 'npm run start:demo', url: `http://127.0.0.1:${PORT}/robots.txt`, env: { PORT: String(PORT) }, reuseExistingServer: !process.env.CI },
  projects: [
    // Все сценарии — в Chromium на двух размерах, покупка и вид — ещё в Firefox и Safari (WebKit)
    { name: 'phone', testMatch: SCENARIOS, use: { ...chrome, viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: 'desktop', testMatch: SCENARIOS, use: { ...chrome, viewport: { width: 1440, height: 900 } } },
    { name: 'search', testMatch: /search\.spec\.ts/, use: { ...chrome, javaScriptEnabled: false } },
    { name: 'look', testMatch: LOOK, use: chrome },
    { name: 'firefox', testMatch: [SCENARIOS, ...LOOK], use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } } },
    { name: 'safari', testMatch: [SCENARIOS, ...LOOK], use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } } },
    { name: 'iphone', testMatch: SCENARIOS, use: { ...devices['iPhone 15'] } },
    // Меняют общее состояние демо-API, поэтому идут по одному и отдельной командой, после остальных
    { name: 'server', testMatch: /server\.spec\.ts/, workers: 1, fullyParallel: false, use: chrome },
  ],
})
