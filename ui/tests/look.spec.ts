import AxeBuilder from '@axe-core/playwright'
import { addToCart, expect, products, test } from './helpers'

const pages = ['/', '/catalog/', '/catalog/cyberflex/', products.ogiwara, products.nereus, products.out, '/sizes/', '/cart/', '/personal/', '/service/codex/system/', '/service/codex/order/', '/service/codex/politics/', '/blog/', '/blog/kategoriya-2/printsip-mnogosloynosti-v-odezhde-ecwcs/', '/nope/', '/ui/', '/en/', '/en/catalog/', '/en/withdraw/', '/en/service/codex/connection/']

for (const href of pages) {
  test(`ширины: ${href}`, async ({ page }) => {
    await page.goto(href)
    for (const width of [320, 390, 768, 1024, 1440, 2560]) {
      await page.setViewportSize({ width, height: 900 })
      // Два кадра: блоки, которые меряют себя сами, успевают перестроиться
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}px`).toBeLessThanOrEqual(0)
      const cut = await page.evaluate(() => {
        const visible = (el: Element) => (el as HTMLElement).checkVisibility({ opacityProperty: true, visibilityProperty: true })
        return [...document.querySelectorAll('button, a.iso-btn, a.iso-tab, h1, h2, h3')].filter((el) => visible(el) && !el.closest('.iso-hidden') && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline').map((el) => el.textContent!.trim().slice(0, 40))
      })
      expect(cut, `${width}px: текст не помещается`).toEqual([])
    }
  })

  test(`доступность: ${href}`, async ({ page }) => {
    await page.goto(href)
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`)).toEqual([])
  })
}

test('доступность: корзина, оформление с ошибками и окно правил', async ({ page }) => {
  const check = async () => {
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
    expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([])
  }
  await addToCart(page)
  await page.goto('/cart/')
  await page.getByRole('link', { name: 'Оформить заказ' }).waitFor()
  await check()
  await page.goto('/cart/order/')
  await page.getByRole('button', { name: 'Заказать и оплатить' }).click()
  await check()
  await page.goto(products.ogiwara)
  await page.getByRole('button', { name: 'Заказать M' }).click()
  await check()
})
