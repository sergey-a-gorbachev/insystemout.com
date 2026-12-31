import { expect, products, test } from '../helpers'

test('12. страницы есть только в своей версии', async ({ page }) => {
  expect((await page.goto('/en/withdraw/'))!.status()).toBe(200)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Withdraw from contract')
  expect((await page.goto('/withdraw/'))!.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Аномалия' })).toBeVisible()
  await expect(page.locator('footer a[href*=withdraw]')).toHaveCount(0)
  // Статья ещё не переведена: её нет ни в списке, ни по адресу
  expect((await page.goto('/en/blog/kategoriya-2/total-black-bez-skuki/'))!.status()).toBe(404)
  await page.goto('/en/blog/')
  await expect(page.locator('a[href*=total-black]')).toHaveCount(0)
})

test('13. переключатель языка ведёт на парную страницу, без пары — на главную', async ({ page, viewport }) => {
  const change = async (label: string) => {
    if (viewport!.width > 860) return page.locator('.iso-header__lang').selectOption({ label })
    await page.locator('.iso-burger').click()
    await page.locator('#mobile-menu').getByRole('link', { name: label, exact: true }).click()
  }
  await page.goto(products.nereus)
  await change('EN')
  await expect(page).toHaveURL(`/en${products.nereus}`)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByText('$445.90').last()).toBeVisible()
  await page.goto('/en/withdraw/')
  await change('RU')
  await expect(page).toHaveURL('/')
})

test.describe('первый визит', () => {
  test.use({ consent: false })
  test('14. согласие: выбор запоминается и меняется из подвала', async ({ page }) => {
    await page.goto('/')
    const bar = page.getByRole('region', { name: 'Cookie' })
    await bar.getByRole('button', { name: 'Только обязательные' }).click()
    await expect(bar).toBeHidden()
    await page.reload()
    await expect(bar).toBeHidden()
    await page.getByRole('contentinfo').getByRole('button', { name: 'Cookie' }).click()
    await bar.getByRole('button', { name: 'Разрешить все' }).click()
    expect((await page.context().cookies()).find((c) => c.name === 'iso_consent')?.value).toBe('all')
  })
})

test('справка: поиск, темы, ссылка на тему', async ({ page }) => {
  await page.goto('/service/codex/system/')
  // Первый ввод может прийти раньше, чем страница оживёт
  await expect(async () => {
    await page.getByLabel('Поиск по вопросам').fill('')
    await page.getByLabel('Поиск по вопросам').fill('возвр')
    await expect(page.getByRole('button', { name: 'Что такое InSystemOut?' })).toBeHidden({ timeout: 1000 })
  }).toPass()
  await expect(page.getByRole('button', { name: 'Как быстро вернутся деньги?' })).toBeVisible()
  await page.getByLabel('Поиск по вопросам').fill('ъъъ')
  await page.getByRole('button', { name: 'Показать всё' }).click()
  await page.getByRole('button', { name: 'Что такое InSystemOut?' }).click()
  await expect(page.getByText('российский бренд технологичной').first()).toBeHidden()
  await page.goto('/service/codex/order/#returns')
  await expect(page.getByRole('heading', { name: 'Обмен и возврат', level: 2 })).toBeVisible()
  await page.getByRole('contentinfo').getByRole('link', { name: 'Доставка' }).click()
  await expect(page.getByRole('heading', { name: 'Доставка', level: 2 })).toBeVisible()
})
