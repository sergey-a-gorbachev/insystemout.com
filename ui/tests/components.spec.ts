import { readFileSync } from 'node:fs'
import type { Locator, Page } from '@playwright/test'
import { expect, test } from './helpers'

/** Компоненты на странице /ui/: размеры, цвета, состояния и клавиатура. Значения берём из tokens.json. */
type Token = { name: string; value: string }
const tokens = JSON.parse(readFileSync(new URL('../design/tokens.json', import.meta.url), 'utf8')) as { color: { tokens: Token[] }; control: { tokens: Token[] }; cut: { tokens: Token[] } }
const color = Object.fromEntries(tokens.color.tokens.map(({ name, value }) => [name, value]))
const rgb = (hex: string) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`
const css = (locator: Locator, name: string) => locator.evaluate((el, key) => getComputedStyle(el).getPropertyValue(key), name)
const height = async (locator: Locator) => Math.round((await locator.boundingBox())!.height)
const part = (page: Page, name: string) => page.getByRole('region', { name, exact: true })

test.beforeEach(({ page }) => page.goto('/ui/').then(() => {}))

test('токены на сайте равны tokens.json', async ({ page }) => {
  // Сборка сокращает #ffffff до #fff
  const list = [...tokens.color.tokens, ...tokens.control.tokens, ...tokens.cut.tokens]
  const actual = await page.evaluate((names) => names.map((n) => getComputedStyle(document.documentElement).getPropertyValue(`--${n}`).trim()), list.map((x) => x.name))
  expect(actual).toEqual(list.map((x) => x.value.replace(/^#(.)\1(.)\2(.)\3$/, '#$1$2$3')))
})

test('Button: размеры, наведение, недоступная и занятая', async ({ page }) => {
  const box = part(page, 'Button')
  const large = box.getByRole('button', { name: 'Открыть метод' })
  expect(await height(large)).toBe(64)
  expect(await height(box.getByRole('button', { name: 'Войти' }))).toBe(56)
  await expect(large).toHaveCSS('background-color', rgb(color.ink!))
  expect(await css(large, 'clip-path')).toContain('20px')
  await large.hover()
  await expect(large).toHaveCSS('background-color', rgb(color.slate!))
  await expect(box.getByRole('button', { name: 'Недоступно' })).toBeDisabled()
  const busy = box.getByRole('button', { name: 'Отправляем' })
  await expect(busy).toHaveAttribute('aria-busy', 'true')
  await expect(busy).toHaveCSS('pointer-events', 'none')
  const primary = part(page, 'Button primary, SizePicker').getByRole('button', { name: 'Заказать M' })
  await expect(primary).toHaveCSS('background-color', rgb(color.lime!))
  await primary.hover()
  await expect(primary).toHaveCSS('background-color', rgb(color['lime-hover']!))
})

test('SizePicker: один выбранный, недоступный размер не нажимается', async ({ page }) => {
  const box = part(page, 'Button primary, SizePicker')
  const size = (name: string) => box.getByRole('button', { name, exact: true })
  await expect(size('M')).toHaveCSS('background-color', rgb(color.paper!))
  await size('L').click()
  await expect(size('L')).toHaveAttribute('aria-pressed', 'true')
  await expect(size('M')).toHaveAttribute('aria-pressed', 'false')
  await expect(size('XL')).toBeDisabled()
  expect(await height(size('L'))).toBe(56)
})

test('Tab: выбранная меняет цвет, число справа', async ({ page }) => {
  const tab = part(page, 'Tab').getByRole('button', { name: 'Материалы' })
  await tab.click()
  await page.mouse.move(0, 0)
  await expect(tab).toHaveCSS('background-color', rgb(color.ink!))
  await expect(tab.locator('i')).toHaveCSS('color', rgb(color.lime!))
})

test('Chip, Rare: рамка и цвета редкости', async ({ page }) => {
  const box = part(page, 'Chip, Tag, Rare')
  await expect(box.getByRole('button', { name: 'Пальто' })).toHaveCSS('border-top-width', '1px')
  await expect(box.getByRole('button', { name: 'Эпический', exact: true })).toHaveCSS('background-color', rgb(color.ink!))
  await expect(box.getByRole('button', { name: 'Чокер' })).toBeDisabled()
  const marks = await box.locator('.iso-rare').evaluateAll((list) => list.slice(-5).map((el) => getComputedStyle(el).backgroundColor))
  expect(marks).toEqual(['base', 'rare', 'epic', 'collab', 'legend'].map((x) => rgb(color[`rare-${x}`]!)))
})

test('Field: подпись, подсказка, ошибка и фокус', async ({ page }) => {
  const box = part(page, 'Field, Check, Pick')
  const email = box.getByLabel('Электронная почта')
  await expect(email).toHaveAttribute('aria-invalid', 'true')
  await expect(email).toHaveAccessibleDescription('Проверьте адрес почты')
  await expect(box.getByText('Проверьте адрес почты')).toHaveCSS('color', rgb(color.error!))
  await expect(box.getByLabel('Телефон')).toHaveAccessibleDescription('Нужен курьерской службе')
  const name = box.getByLabel('Имя и фамилия')
  expect(await height(name)).toBe(64)
  await name.focus()
  expect(await css(name.locator('xpath=..'), 'box-shadow')).toContain(rgb(color.focus!))
})

test('Check и Pick: щелчок по подписи, стрелки, цвет выбранного', async ({ page }) => {
  const box = part(page, 'Field, Check, Pick')
  const agree = box.getByLabel('Принимаю условия оферты')
  await box.getByText('Принимаю условия оферты').click()
  await expect(agree).toBeChecked()
  expect(await agree.evaluate((el) => el.getBoundingClientRect().width)).toBe(24)
  const point = box.getByRole('radio', { name: /Пункт выдачи/ })
  await point.focus()
  await page.keyboard.press('ArrowDown')
  const courier = box.getByRole('radio', { name: /Курьер/ })
  await expect(courier).toBeChecked()
  await expect(point).not.toBeChecked()
  await expect(box.locator('.iso-pick').nth(1)).toHaveCSS('background-color', rgb(color.ink!))
})

test('Accordion: клавиатура, ответ остаётся в HTML', async ({ page }) => {
  const box = part(page, 'Accordion, Item')
  const button = box.getByRole('button', { name: 'Что такое InSystemOut?' })
  const answer = box.getByText('Российский бренд технологичной одежды.')
  await expect(answer).toBeVisible()
  await button.press('Enter')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(answer).toBeHidden()
  await expect(answer).toBeAttached()
})

test('Thermo: полоса стоит на своём месте шкалы', async ({ page }) => {
  const box = part(page, 'Thermo, Bar')
  const [scale, fill] = [(await box.locator('.iso-thermo').boundingBox())!, (await box.locator('.iso-thermo__fill').boundingBox())!]
  expect((fill.x - scale.x) / scale.width).toBeCloseTo(0.375, 2)
  expect(fill.width / scale.width).toBeCloseTo(0.325, 2)
})

test('ProductCard: нет в наличии — фото серое, цена обычным шрифтом', async ({ page }) => {
  const card = part(page, 'ProductCard, ArticleCard').locator('.iso-product.is-out')
  expect(await css(card.locator('.iso-photo'), 'filter')).toContain('grayscale(1)')
  await expect(card.locator('.iso-product__price')).toHaveCSS('font-weight', '400')
})

test('Gallery: миниатюры, стрелки по кругу, жест', async ({ page, browserName }) => {
  const box = part(page, 'Gallery')
  const main = box.getByRole('group', { name: 'Фото товара' })
  await box.getByRole('button', { name: 'Предыдущее фото' }).click()
  await expect(main).toContainText('3 / 3')
  await box.getByRole('group', { name: 'Все фото' }).getByRole('button').first().click()
  await expect(main).toContainText('1 / 3')
  if (browserName !== 'chromium') return
  // Касание из теста умеет только Chromium
  await main.evaluate((el) => {
    const touch = (x: number) => new Touch({ identifier: 1, target: el, clientX: x, clientY: 100 })
    el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [touch(300)], changedTouches: [touch(300)] }))
    el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [touch(200)] }))
  })
  await expect(main).toContainText('2 / 3')
})

test('Qty: меньше одного нельзя', async ({ page }) => {
  const box = part(page, 'Qty, SmallLine, SumList').getByRole('group', { name: 'Количество' })
  await expect(box.getByRole('button', { name: 'Меньше' })).toBeDisabled()
  await box.getByRole('button', { name: 'Больше' }).click()
  await expect(box.getByRole('status')).toHaveText('2')
  await expect(box.getByRole('button', { name: 'Меньше' })).toBeEnabled()
})

test('Alert, Status, Steps: цвет по смыслу, текущий шаг назван', async ({ page }) => {
  const box = part(page, 'Alert, Status, Steps')
  await expect(box.locator('.iso-alert--error')).toHaveCSS('background-color', rgb(color.error!))
  await expect(box.locator('.iso-alert--ok')).toHaveCSS('background-color', rgb(color.lime!))
  await expect(box.locator('[aria-current=step]')).toHaveText('Собираем')
  await expect(box.locator('.iso-status--bad')).toHaveCSS('background-color', rgb(color.error!))
})

test('Dialog: фокус внутри, Escape закрывает, фокус возвращается', async ({ page }) => {
  const button = page.getByRole('button', { name: 'Открыть окно' })
  await button.click()
  const dialog = page.getByRole('dialog', { name: 'Персональный заказ' })
  await expect(dialog).toBeVisible()
  expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(button).toBeFocused()
})
