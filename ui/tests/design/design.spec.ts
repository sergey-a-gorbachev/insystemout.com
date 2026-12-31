import { readdirSync, readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'
import { addToCart, expect, fillCheckout, login, person, products, test } from '../helpers'
import { COMPONENTS, snap, type Item } from './snap'

/**
 * Сверка с макетами. Эталоны golden/*.json сняты с макетов той же функцией snap на трёх ширинах.
 * Для каждого текста и компонента сравниваем место, расстояние до предыдущего, размер и стиль.
 */
const WIDTHS = [390, 768, 1440]
const article = '/blog/kategoriya-2/printsip-mnogosloynosti-v-odezhde-ecwcs/'
const go = (href: string) => (page: Page) => page.goto(href)

/** Корзина из макета: Нереус M и Киллар L */
async function mockupCart(page: Page) {
  await addToCart(page, products.nereus)
  await page.goto(products.killar)
  await page.getByRole('button', { name: 'L', exact: true }).click()
  await page.getByRole('button', { name: 'В корзину L' }).click()
  await expect(page.getByRole('button', { name: /В корзине/ })).toBeVisible()
}
const paid = (answer: string) => async (page: Page) => {
  await mockupCart(page)
  await page.goto('/cart/order/')
  await fillCheckout(page, person)
  await page.getByRole('button', { name: 'Заказать и оплатить' }).click()
  await page.getByRole('button', { name: answer }).click()
  await page.waitForURL('**/cart/done/**')
}
const account = (section: string) => async (page: Page) => {
  await login(page)
  await page.goto(`/personal/${section}/`)
  await expect(page.getByText('340 EXP')).toBeVisible()
}

const pages: Record<string, (page: Page) => Promise<unknown>> = {
  Main: go(products.ogiwara),
  Nereus: go(products.nereus),
  NereusEn: go(`/en${products.nereus}`),
  Home: go('/'),
  Catalog: go('/catalog/'),
  Faq: go('/service/codex/system/'),
  Order: go('/service/codex/order/'),
  Company: go('/service/codex/politics/'),
  Contact: go('/service/codex/connection/'),
  Sizes: go('/sizes/'),
  Blog: go('/blog/'),
  Article: go(article),
  Cart: async (page) => (await mockupCart(page), await page.goto('/cart/')),
  Checkout: async (page) => (await mockupCart(page), await page.goto('/cart/order/')),
  Done: paid('Оплатить'),
  DoneWait: paid('Проверяется'),
  DoneFail: paid('Отклонить'),
  Login: go('/personal/'),
  LoginNew: async (page) => (await page.goto('/personal/', { waitUntil: 'networkidle' }), await page.getByRole('button', { name: 'Регистрация' }).click()),
  Account: account('orders'),
  AccountAppeals: account('appeals'),
  Lost: go('/nope/'),
  WithdrawEn: go('/en/withdraw/'),
}

/** Осознанные отличия от макетов. Всё остальное должно совпасть. */
const EXPECTED: Record<string, RegExp> = {
  // Выбор из двух языков вместо четырёх, номера заказов растут, в шапке число вещей в корзине
  '*': /^(ru|en|de|中文|0|1|2|10\d\d|,|\/)$/,
  // Подпись закрытого метода на телефоне стоит на линии логотипа, «Legend» на планшете не переносится посреди слова
  Home: /^(неориентал|экипировка|уровни редкости|base|rare|epic|collab|legend|премиальная редкость.*|box:(option|section|product__shots))$/,
  // На телефоне название вкладки стоит по центру, поля у неё меньше
  Sizes: /^(мужская|женская|унисекс|box:tab)$/,
  // Группы фильтров сделаны на <details>. Размер 2XL в макете забыли, он сдвигает рамки, место надписей сверяем
  Catalog: /^box:(acc__btn|chip|product__shots)$/,
  // История обращений — список <ul>, вид тот же
  AccountAppeals: /^box:spec$/,
  // Английских документов пока нет: вместо оферты и политики одна ссылка на реквизиты
  NereusEn: /^(terms of sale|privacy policy|© insystemout|box:footer)$/,
  WithdrawEn: /^(terms of sale|privacy policy|© insystemout|box:footer)$/,
  // Список других статей: в макете в двух местах разный перенос
  Blog: /^(киберпанк одежда: эстетика и популярность|почему военная концепция.*)$/,
}
const allowed = (name: string, key: string) => EXPECTED['*']!.test(key) || Boolean(EXPECTED[name]?.test(key))

const keyOf = (i: Item) => (i.t === 'box' ? `box:${i.k}` : i.k)

/** Общая подпоследовательность: пары одинаковых элементов в одном порядке. Из двух одинаковых текстов берём тот, что похож стилем. */
function pairs(a: Item[], b: Item[]) {
  const size: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  const score = (x: Item, y: Item) => (keyOf(x) !== keyOf(y) ? 0 : sameStyle(x.s, y.s) ? 3 : 2)
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) {
      const same = score(a[i]!, b[j]!)
      size[i]![j] = Math.max(same && same + size[i + 1]![j + 1]!, size[i + 1]![j]!, size[i]![j + 1]!)
    }
  const found: [Item, Item][] = []
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    const same = score(a[i]!, b[j]!)
    if (same && size[i]![j] === same + size[i + 1]![j + 1]!) found.push([a[i++]!, b[j++]!])
    else if (size[i + 1]![j]! >= size[i]![j + 1]!) i++
    else j++
  }
  return found
}

/** Стили равны, если совпали слова и цвета, а размеры отличаются меньше чем на 0,1 px: браузеры округляют их по-разному */
function sameStyle(a: string, b: string) {
  const [x, y] = [a.split(' '), b.split(' ')]
  return x.length === y.length && x.every((word, i) => word === y[i] || Math.abs(parseFloat(word) - parseFloat(y[i]!)) < 0.1)
}

function compare(name: string, golden: Item[], actual: Item[], tolerance: number) {
  const problems: string[] = []
  for (const t of ['text', 'box'] as const) {
    const [a, b] = [golden.filter((i) => i.t === t), actual.filter((i) => i.t === t)]
    const matched = pairs(a, b)
    const have = new Set(matched.map(([x]) => x))
    // Текст может быть разбит на узлы иначе: «Чёрный», «,», «M». Тогда ищем его внутри общего текста.
    const whole = b.map((i) => i.k).join(' ')
    for (const x of a) if (!have.has(x) && !allowed(name, keyOf(x)) && !(t === 'text' && whole.replace(/ /g, '').includes(x.k.replace(/ /g, '')))) problems.push(`нет: ${keyOf(x).slice(0, 60)}`)
    let before: [Item, Item] | undefined
    for (const [x, y] of matched) {
      const off = (['x', 'w', 'h'] as const).filter((side) => Math.abs(x[side] - y[side]) > tolerance).map((side) => `${side} ${x[side]} → ${y[side]}`)
      const gap = before ? [x.y - before[0].y, y.y - before[1].y] : [x.y, y.y]
      if (Math.abs(gap[0]! - gap[1]!) > tolerance) off.push(`отступ ${gap[0]!.toFixed(0)} → ${gap[1]!.toFixed(0)}`)
      if (!sameStyle(x.s, y.s)) off.push(`стиль ${x.s} → ${y.s}`)
      if (off.length && !allowed(name, keyOf(x)) && !(before && allowed(name, keyOf(before[0])))) problems.push(`${keyOf(x).slice(0, 50)}: ${off.join(', ')}`)
      before = [x, y]
    }
  }
  return problems
}

test('у каждого эталона есть страница', () => {
  const files = readdirSync(new URL('./golden/', import.meta.url)).map((f) => f.replace('.json', ''))
  expect(files.sort()).toEqual(Object.keys(pages).sort())
})

for (const [name, open] of Object.entries(pages)) {
  test(`как в макете: ${name}`, async ({ page, browserName }) => {
    const golden = JSON.parse(readFileSync(new URL(`./golden/${name}.json`, import.meta.url), 'utf8')) as Record<string, [string, string, number, number, number, number, string][]>
    await open(page)
    await page.waitForLoadState('networkidle')
    // Дать закончиться смене цвета нажатой кнопки
    await page.mouse.move(0, 0)
    await page.waitForTimeout(300)
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 1000 })
      await page.evaluate(async () => {
        await document.fonts.ready
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
      })
      const actual = await page.evaluate(({ source, components }) => (0, eval)(`(${source})`)(components) as Item[], { source: snap.toString(), components: COMPONENTS })
      const expected = golden[width]!.map(([t, k, x, y, w, h, s]): Item => ({ t: t === 'b' ? 'box' : 'text', k, x, y, w, h, s }))
      // Firefox и WebKit чуть иначе округляют ширину букв
      expect.soft(compare(name, expected, actual, browserName === 'chromium' ? 2.5 : 5), `${width}px`).toEqual([])
    }
  })
}
