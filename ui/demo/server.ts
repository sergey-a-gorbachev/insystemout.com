/**
 * Демо-API: отдельный процесс, который отвечает так же, как позже будет отвечать Битрикс.
 * Запуск: npm run demo. Сайт знает о нём только адрес API_URL.
 */
import { randomUUID } from 'node:crypto'
import { createServer, type IncomingMessage } from 'node:http'
import { pathToFileURL } from 'node:url'
import type { z } from 'zod'
import * as contract from '../src/api/contract.ts'
import { codes, products, resetProducts, texts, type SiteCode } from './data.ts'
import * as shop from './shop.ts'
import * as views from './views.ts'

type Context = { site: SiteCode; query: URLSearchParams; id: string; session: shop.Session; body: unknown }
type Route = keyof typeof contract.routes
const { Problem } = shop
const state = { delay: 0, down: false }

/** Проверка тела по контракту. Первая ошибка превращается в { code, field, message } */
function parse<T extends z.ZodType>(schema: T, { body, site }: Context): z.infer<T> {
  const result = schema.safeParse(body)
  if (result.success) return result.data
  const issue = result.error.issues[0]!
  const field = String(issue.path[0] ?? '')
  const e = texts[site].shop.errors
  const empty = !(body as Record<string, unknown>)?.[field]
  throw new Problem(422, 'invalid', empty ? (field === 'consent' ? e.consent : e.required) : field === 'email' ? e.email : field === 'password' ? e.password : e.required, field)
}
const found = <T>(value: T | null, { site }: Context): T => {
  if (value === null) throw new Problem(404, 'not_found', texts[site].shop.errors.notFound)
  return value
}

const handlers: Record<Route, (c: Context) => unknown> = {
  'GET /site': (c) => views.site(c.site),
  'GET /urls': (c) => views.urls(c.site),
  'GET /pages/{code}': (c) => found(views.page(c.id, c.site), c),
  'GET /catalog': (c) => found(views.catalog(c.query.get('section') ?? '', c.query, c.site), c),
  'GET /products/{code}': (c) => found(views.product(c.id, c.site), c),
  'GET /articles': (c) => found(views.blog(c.query.get('section') ?? '', c.site), c),
  'GET /articles/{code}': (c) => found(views.article(c.id, c.site), c),
  'GET /me': (c) => shop.me(c.session),
  'GET /cart': (c) => shop.cart(c.session, c.site),
  'POST /cart/items': (c) => shop.addToCart(c.session, c.site, parse(contract.CartAdd, c)),
  'PATCH /cart/items': (c) => shop.changeCart(c.session, c.site, parse(contract.CartPatch, c)),
  'POST /cart/code': (c) => shop.applyCode(c.session, c.site, String((c.body as { code?: string })?.code ?? '')),
  'GET /checkout/options': (c) => shop.options(c.session, c.site, c.query.get('country'), c.query.get('delivery')),
  'POST /orders': (c) => shop.createOrder(c.session, c.site, parse(contract.OrderCreate, c)),
  'GET /orders': (c) => (shop.requireUser(c.session, c.site), c.session.orders.map((o) => shop.orderView(o, c.site))),
  'GET /orders/{id}': (c) => shop.orderView(shop.findOrder(c.session, c.site, c.id), c.site),
  'GET /account': (c) => shop.account(c.session, c.site),
  'PATCH /account': (c) => shop.saveProfile(c.session, c.site, parse(contract.Profile, c)),
  'GET /appeals': (c) => (shop.requireUser(c.session, c.site), shop.appeals(c.session, c.site)),
  'POST /appeals': (c) => (shop.requireUser(c.session, c.site), shop.addAppeal(c.session, c.site, parse(contract.AppealCreate, c))),
  'POST /auth/login': (c) => {
    const { email, password } = parse(contract.Login, c)
    return shop.login(c.session, c.site, email, password)
  },
  'POST /auth/register': (c) => {
    const { name, email, news } = parse(contract.Register, c)
    c.session.user = { name, email }
    c.session.profile = { news }
    return shop.me(c.session)
  },
  'POST /auth/reset': (c) => (parse(contract.Reset, c), { ok: true }),
  'POST /auth/logout': (c) => ((c.session.user = null), { ok: true }),
  'POST /withdrawals': (c) => ({ receivedAt: new Date().toISOString(), email: parse(contract.WithdrawalCreate, c).email }),
  'POST /stock-alerts': (c) => (parse(contract.StockAlertCreate, c), { ok: true }),
}

function match(method: string, path: string): [Route, string] | null {
  const exact = `${method} ${path}` as Route
  if (exact in handlers) return [exact, '']
  const cut = path.lastIndexOf('/')
  const id = decodeURIComponent(path.slice(cut + 1))
  for (const name of ['{code}', '{id}']) {
    const route = `${method} ${path.slice(0, cut)}/${name}` as Route
    if (id && route in handlers) return [route, id]
  }
  return null
}

const readBody = async (req: IncomingMessage) => {
  let text = ''
  for await (const chunk of req) text += chunk
  if (!text) return {}
  if (req.headers['content-type']?.includes('form')) return Object.fromEntries(new URLSearchParams(text))
  try {
    return JSON.parse(text)
  } catch {
    return {}
  }
}

/** Вместо страницы банка: три кнопки с тремя исходами */
const payPage = (id: string, site: SiteCode) => {
  const t = site === 'ru' ? ['Демо-оплата заказа', 'Оплатить', 'Отклонить', 'Проверяется'] : ['Demo payment for order', 'Pay', 'Decline', 'Pending']
  const button = (value: string, label: string) => `<button name="result" value="${value}" style="font:600 18px sans-serif;padding:16px 28px;margin:0 8px 8px 0">${label}</button>`
  return `<!doctype html><html lang="${site}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>${t[0]} ${id}</title><body style="font:18px sans-serif;margin:10vh auto;max-width:560px;padding:0 20px"><h1>${t[0]} ${id}</h1><form method="post">${button('paid', t[1]!)}${button('failed', t[2]!)}${button('pending', t[3]!)}</form></body></html>`
}

export const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://demo')
  const path = url.pathname.replace(/\/$/, '')
  const send = (status: number, data: unknown, headers: Record<string, string> = {}) => {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers })
    res.end(JSON.stringify(data))
  }
  const body = req.method === 'GET' ? {} : await readBody(req)

  // Рычаги для тестов. Наружу их не открывает ни сайт, ни nginx
  if (path === '/__demo/reset') {
    resetProducts()
    shop.resetSessions()
    Object.assign(state, { delay: 0, down: false })
    return send(200, { ok: true })
  }
  if (path === '/__demo/set') {
    const { product, delay, down } = body
    if (product) Object.assign(products.find((p) => p.id === product.id) ?? {}, product)
    if (delay !== undefined) state.delay = delay
    if (down !== undefined) state.down = down
    return send(200, { ok: true })
  }

  const site = codes.includes(url.searchParams.get('site') as SiteCode) ? (url.searchParams.get('site') as SiteCode) : 'ru'
  if (state.delay) await new Promise((done) => setTimeout(done, state.delay))
  if (state.down) return send(503, { code: 'unavailable', message: texts[site].shop.errors.down })

  const known = /(?:^|;\s*)iso_sid=([\w-]+)/.exec(req.headers.cookie ?? '')?.[1]
  const sid = known ?? randomUUID()
  const session = shop.session(sid)
  const cookie: Record<string, string> = known ? {} : { 'set-cookie': `iso_sid=${sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000` }

  const route = path.replace(/^\/api\/v1/, '')
  try {
    const pay = /^\/demo-pay\/(\d+)$/.exec(route)
    if (pay) {
      const order = shop.findOrder(session, site, pay[1]!)
      if (req.method === 'POST') {
        order.payment = ['paid', 'failed', 'pending'].includes(body.result) ? body.result : 'failed'
        order.stage = order.payment === 'paid' ? 2 : 1
        res.writeHead(303, { location: `${site === 'ru' ? '' : `/${site}`}/cart/done/?order=${order.id}` })
        return res.end()
      }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
      return res.end(payPage(order.id, site))
    }
    const hit = match(req.method ?? 'GET', route)
    if (!hit) throw new Problem(404, 'not_found', texts[site].shop.errors.notFound)
    send(200, handlers[hit[0]]({ site, query: url.searchParams, id: hit[1], session, body }), cookie)
  } catch (error) {
    if (error instanceof Problem) return send(error.status, { code: error.code, ...(error.field ? { field: error.field } : {}), message: error.message }, cookie)
    console.error(error)
    send(500, { code: 'internal', message: texts[site].shop.errors.down })
  }
})

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.DEMO_PORT ?? 4000)
  server.listen(port, () => console.log(`Демо-API: http://localhost:${port}/api/v1`))
}
