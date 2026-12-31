import { existsSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest'
import type { z } from 'zod'
import { routes } from '../src/api/contract.ts'
import { server } from './server.ts'

type Route = keyof typeof routes
let base = ''
beforeAll(async () => {
  await new Promise<void>((done) => server.listen(0, done))
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})
afterAll(() => void server.close())
beforeEach(async () => void (await fetch(`${base}/__demo/reset`, { method: 'POST' })))

/** Покупатель со своей cookie. Каждый успешный ответ проверяется по контракту. */
function buyer(site = 'ru') {
  let cookie = ''
  return async (route: Route, path = '', body?: unknown) => {
    const [method = 'GET', address = ''] = route.split(' ')
    const url = new URL(`/api/v1${path || address}`, base)
    url.searchParams.set('site', site)
    const response = await fetch(url, { method, headers: { 'content-type': 'application/json', cookie }, body: body ? JSON.stringify(body) : undefined })
    cookie = response.headers.get('set-cookie')?.split(';')[0] ?? cookie
    const data = await response.json()
    if (response.ok) expect(routes[route].response.safeParse(data).error?.issues ?? [], `${route} ${path}`).toEqual([])
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return { status: response.status, data: data as any }
  }
}
type Url = z.infer<(typeof routes)['GET /urls']['response']>[number]

test.each(['ru', 'en'])('%s: все адреса открываются, ответы подходят под контракт', async (site) => {
  const call = buyer(site)
  await call('GET /site')
  const { data } = await call('GET /urls')
  const codeOf = (u: Url) => u.href.split('/').at(-2)!
  for (const u of data as Url[]) {
    const code = codeOf(u)
    if (u.kind === 'product') expect((await call('GET /products/{code}', `/products/${code}`)).data.current.href).toBe(u.href)
    if (u.kind === 'article') expect((await call('GET /articles/{code}', `/articles/${code.toLowerCase()}`)).status).toBe(200)
    if (u.kind === 'catalog') expect((await call('GET /catalog', `/catalog?section=${code === 'catalog' ? '' : code}`)).data.href).toBe(u.href)
  }
  expect(new Set((data as Url[]).map((u) => u.href)).size).toBe(data.length)
}, 30_000)

test('у всех фото есть файл, в английской версии нет русского текста', async () => {
  const pages = await Promise.all(['ru', 'en'].map(async (site) => {
    const call = buyer(site)
    const urls = (await call('GET /urls')).data as Url[]
    const products = await Promise.all(urls.filter((u) => u.kind === 'product').map((u) => call('GET /products/{code}', `/products/${u.href.split('/').at(-2)}`)))
    const rest = [await call('GET /site'), await call('GET /catalog'), await call('GET /articles'), ...(await Promise.all(['home', 'sizes', 'system', 'order', 'connection', 'politics'].map((code) => call('GET /pages/{code}', `/pages/${code}`))))]
    return JSON.stringify([...products, ...rest].map((x) => x.data))
  }))
  const files = new Set(pages.join().match(/\/media\/[\w-]+\.webp/g))
  expect([...files].filter((f) => !existsSync(new URL(`../public${f}`, import.meta.url)))).toEqual([])
  expect(pages[1]!.match(/[а-яё]{3,}/gi) ?? []).toEqual([])
}, 30_000)

test('фильтры: счётчик равен числу вещей после выбора', async () => {
  const call = buyer()
  const { data } = await call('GET /catalog', '/catalog?gender=men')
  for (const facet of data.facets)
    for (const v of facet.values.slice(0, 3)) {
      const keep = facet.key === 'gender' ? '' : 'gender=men&'
      expect((await call('GET /catalog', `/catalog?${keep}${facet.key}=${v.value}`)).data.total, `${facet.key}=${v.value}`).toBe(v.count)
    }
})

test('корзина: суммы, код, правила персонального заказа, нет в наличии', async () => {
  const call = buyer()
  const add = (variantId: string, more = {}) => call('POST /cart/items', '', { variantId, size: 'M', ...more })
  expect((await add('killar_1_0_rrraaen_red', { size: 'L', qty: 2 })).data.total).toEqual({ amount: 23940, currency: 'RUB' })
  expect(await add('ogiwara-1-0-hayashi-grey')).toMatchObject({ status: 422, data: { code: 'rules_required' } })
  expect((await add('ogiwara-1-0-hayashi-grey', { rulesAccepted: true })).data.count).toBe(3)
  expect(await add('apollo-1-0-bronze')).toMatchObject({ status: 409, data: { code: 'out_of_stock' } })
  expect(await call('POST /cart/code', '', { code: 'нет' })).toMatchObject({ status: 422, data: { field: 'code' } })
  const { data } = await call('POST /cart/code', '', { code: 'system10' })
  expect(data.total.amount).toBeCloseTo((23940 + 31970) * 0.9)
})

test('заказ: поля и согласия зависят от страны, итог равен показанному', async () => {
  const call = buyer('en')
  await call('POST /cart/items', '', { variantId: 'nemeus-1-0', size: 'M' })
  const { data: us } = await call('GET /checkout/options', '/checkout/options?country=us')
  const { data: at } = await call('GET /checkout/options', '/checkout/options?country=at')
  expect(at.payments.map((p: { code: string }) => p.code)).toContain('sepa')
  expect(us.payments.map((p: { code: string }) => p.code)).not.toContain('sepa')
  const order = { country: 'at', delivery: 'cdek-global', payment: 'card', consents: ['terms'], fields: { name: 'A', email: 'a@b.at', phone: '1', street: 'S', zip: '1', city: 'W' } }
  expect(await call('POST /orders', '', { ...order, consents: [] })).toMatchObject({ status: 422, data: { field: 'terms' } })
  expect(await call('POST /orders', '', { ...order, fields: { ...order.fields, zip: '' } })).toMatchObject({ status: 422, data: { field: 'zip' } })
  const { data: created } = await call('POST /orders', '', order)
  const { data: saved } = await call('GET /orders/{id}', `/orders/${created.orderId}`)
  expect(saved.total).toEqual(at.totals.total)
  expect(saved.payment).toBe('unpaid')
  expect(await buyer('en')('GET /orders/{id}', `/orders/${created.orderId}`)).toMatchObject({ status: 404 })
})

test('кабинет закрыт без входа', async () => {
  const call = buyer()
  for (const route of ['GET /orders', 'GET /account', 'GET /appeals'] as const) expect((await call(route)).status).toBe(401)
  expect(await call('POST /auth/login', '', { email: 'a@b.ru', password: 'нет' })).toMatchObject({ status: 422, data: { field: 'password' } })
  await call('POST /auth/login', '', { email: 'a@b.ru', password: 'demo-pass' })
  expect((await call('GET /orders')).data).toHaveLength(3)
  expect((await call('POST /appeals', '', { topic: 'order', message: 'Где заказ?' })).data.items[0].message).toBe('Где заказ?')
})

test('мои данные сохраняются, активные заказы посчитаны, версии модели идут от самой редкой', async () => {
  const call = buyer()
  await call('POST /auth/login', '', { email: 'a@b.ru', password: 'demo-pass' })
  const { data } = await call('GET /account')
  expect(data.active).toEqual({ count: 2, text: 'Один ждёт оплаты' })
  const user = { ...data.user, name: 'Иван', email: 'new@b.ru', news: true }
  expect((await call('PATCH /account', '', user)).data.user).toEqual(user)
  expect((await call('PATCH /account', '', { ...user, email: 'нет' })).status).toBe(422)
  expect((await call('GET /me')).data.user.email).toBe('new@b.ru')
  const { variants } = (await call('GET /products/{code}', '/products/nemeus-1-0')).data
  expect(variants.map((v: { level: { code: string } }) => v.level.code)).toEqual(['legend', 'epic', 'rare'])
})
