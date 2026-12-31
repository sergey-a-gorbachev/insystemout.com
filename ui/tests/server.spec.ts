import { createHmac } from 'node:crypto'
import { expect, products, test } from './helpers'

const API = process.env.API_URL ?? 'http://127.0.0.1:4000'
const demo = (action: string, body = {}) => fetch(`${API}/__demo/${action}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
const SECRET = process.env.REVALIDATE_SECRET ?? 'demo-secret'
const changed = (tags: string[], secret = SECRET) => {
  const data = JSON.stringify({ tags })
  return { data, headers: { 'content-type': 'application/json', 'x-signature': createHmac('sha256', secret).update(data).digest('hex') } }
}

test.describe.configure({ mode: 'serial' })
test.afterAll(async () => void (await demo('reset')))

test('15. API недоступен: витрина открывается из кеша, корзина объясняет ошибку', async ({ page }) => {
  await demo('set', { down: true })
  await page.goto('/catalog/')
  await expect(page.locator('.iso-product')).toHaveCount(12)
  await page.goto(products.killar)
  await page.getByRole('button', { name: /В корзину/ }).click()
  await expect(page.getByText('Сервис временно недоступен')).toBeVisible()
  await page.goto('/cart/')
  await expect(page.getByText('Сервис временно недоступен')).toBeVisible()
  await demo('set', { down: false })
  await page.getByRole('button', { name: 'Попробовать ещё раз' }).click()
  await expect(page.getByRole('heading', { name: 'Пока пусто' })).toBeVisible()
})

test('16. новая цена после /revalidate видна первому же посетителю в обеих версиях', async ({ request }) => {
  test.setTimeout(90_000)
  const text = async (href: string) => (await (await request.get(href)).text()).replace(/\s|&nbsp;/g, ' ')
  expect(await text(products.killar)).toContain('11 970 ₽')
  await demo('set', { product: { id: 'killar_1_0_rrraaen_red', price: { RUB: 9990, USD: 99.5 } } })
  expect((await request.post('/revalidate', changed(['product:killar_1_0_rrraaen_red'], 'чужой ключ'))).status()).toBe(401)
  const response = await request.post('/revalidate', changed(['product:killar_1_0_rrraaen_red']))
  expect(await response.json()).toMatchObject({ tags: ['product:killar_1_0_rrraaen_red', 'catalog'] })
  expect(await text(products.killar)).toContain('9 990 ₽')
  expect(await text(`/en${products.killar}`)).toContain('$99.50')
  expect(await text('/catalog/')).toContain('9 990 ₽')
  // Соседняя версия той же модели показывает цену в списке версий
  expect(await text('/catalog/cyberflex/killar/killar_1_0_rust/')).toContain('9 990 ₽')
})
