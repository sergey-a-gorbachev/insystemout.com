import { test as base, expect, type Page } from '@playwright/test'

/**
 * В сборке WebKit от Playwright событие load после нескольких переходов иногда не приходит, хотя страница
 * и сеть уже готовы. В WebKitGTK 2.52 на тех же страницах оно приходит всегда, поэтому ждём тишину в сети.
 */
function waitForNetwork(page: Page) {
  const { goto, reload, waitForURL } = page
  page.goto = (url, options) => goto.call(page, url, { waitUntil: 'networkidle', ...options })
  page.reload = (options) => reload.call(page, { waitUntil: 'networkidle', ...options })
  page.waitForURL = (url, options) => waitForURL.call(page, url, { waitUntil: 'networkidle', ...options })
}

/** Согласие на cookie уже выбрано, ошибка скрипта на странице валит тест */
export const test = base.extend<{ consent: boolean }>({
  consent: [true, { option: true }],
  page: async ({ page, consent, baseURL, browserName }, run) => {
    if (browserName === 'webkit') waitForNetwork(page)
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    if (consent) await page.context().addCookies([{ name: 'iso_consent', value: 'essential', url: baseURL! }])
    await run(page)
    expect(errors, 'ошибки скриптов').toEqual([])
  },
})
export { expect }

export const products = {
  killar: '/catalog/cyberflex/killar/killar_1_0_rrraaen_red/',
  nereus: '/catalog/cyberflex/nemeus/nemeus-1-0/',
  nereusEpic: '/catalog/cyberflex/nemeus/nemeus-1-0-black/',
  ogiwara: '/catalog/neoriental/ogiwara/ogiwara-1-0-hayashi-grey/',
  out: '/catalog/cyberflex/apollo/apollo-1-0-bronze/',
}

export async function addToCart(page: Page, href = products.killar) {
  await page.goto(href)
  const en = href.startsWith('/en/')
  await page.getByRole('button', { name: en ? /^(Add .+ to cart|Pre-order in .+)$/ : /^(В корзину|Оформить предзаказ)/ }).click()
  await expect(page.getByRole('button', { name: en ? /In your cart/ : /В корзине/ })).toBeVisible()
}

export async function fillCheckout(page: Page, fields: Record<string, string>) {
  for (const [label, value] of Object.entries(fields)) await page.getByLabel(label, { exact: true }).fill(value)
  for (const box of await page.getByRole('checkbox').all()) await box.check()
}
export const person = { 'Имя и фамилия': 'Иван Петров', 'Электронная почта': 'ivan@example.com', Телефон: '+79000000000', Город: 'Казань', 'Адрес пункта выдачи': 'ул. Баумана, 1' }

export async function login(page: Page, prefix = '') {
  await page.goto(`${prefix}/personal/`)
  await page.getByLabel(prefix ? 'Email' : 'Электронная почта').fill('ivan@example.com')
  await page.getByLabel(prefix ? 'Password' : 'Пароль', { exact: false }).first().fill('demo-pass')
  await page.locator('form').getByRole('button', { name: prefix ? 'Log in' : 'Войти' }).click()
  await page.waitForURL(`**${prefix}/personal/orders/`)
}
