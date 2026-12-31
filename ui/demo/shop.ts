/** Личная часть API: корзина, оформление, заказы, кабинет. Состояние живёт в памяти процесса. */
import { randomUUID } from 'node:crypto'
import { currency, fill, prefix, products, texts, type SiteCode, type Texts } from './data.ts'
import { card } from './views.ts'

type Line = { id: string; productId: string; size: string; qty: number }
type OrderRecord = { id: string; site: SiteCode; createdAt: string; payment: 'paid' | 'pending' | 'failed' | 'unpaid'; stage: number; lines: Line[]; prices: number[]; discount: number; delivery: { title: string; amount: number; track?: string }; country: string }
export type Session = { cart: Line[]; code: string; user: { name: string; email: string } | null; profile: Texts; orders: OrderRecord[]; appeals: Texts[] }

export class Problem extends Error {
  status: number
  code: string
  field?: string
  constructor(status: number, code: string, message: string, field?: string) {
    super(message)
    this.status = status
    this.code = code
    this.field = field
  }
}

const sessions = new Map<string, Session>()
let nextOrder = 1053
export const resetSessions = () => {
  sessions.clear()
  nextOrder = 1053
}
export function session(sid: string): Session {
  let s = sessions.get(sid)
  if (!s) sessions.set(sid, (s = { cart: [], code: '', user: null, profile: {}, orders: [], appeals: [] }))
  return s
}

const shop = (site: SiteCode) => texts[site].shop
const money = (site: SiteCode, amount: number) => ({ amount: Math.round(amount * 100) / 100, currency: currency(site) })
const priceOf = (site: SiteCode, id: string) => products.find((p) => p.id === id)?.price?.[currency(site)] ?? 0

/* ---------- корзина ---------- */
const DISCOUNT: Record<string, number> = { SYSTEM10: 0.1 }

function lineView(site: SiteCode, line: Line, price = priceOf(site, line.productId)) {
  const p = products.find((x) => x.id === line.productId)!
  const c = card(p, site)
  return {
    id: line.id,
    href: c.href,
    name: c.name,
    version: c.version,
    size: line.size,
    level: c.level,
    status: texts[site].catalog.cartStatus[p.status] ?? texts[site].catalog.status[p.status],
    qty: line.qty,
    max: 9,
    sum: money(site, price * line.qty),
    image: { ...c.images[0]!, alt: '' },
  }
}

function totals(s: Session, site: SiteCode) {
  const goods = s.cart.reduce((sum, l) => sum + priceOf(site, l.productId) * l.qty, 0)
  const discount = goods * (DISCOUNT[s.code] ?? 0)
  return { goods, discount }
}

export function cart(s: Session, site: SiteCode) {
  const { goods, discount } = totals(s, site)
  const kinds = new Set(s.cart.map((l) => products.find((p) => p.id === l.productId)!.status))
  return {
    items: s.cart.map((l) => lineView(site, l)),
    count: s.cart.reduce((n, l) => n + l.qty, 0),
    goods: money(site, goods),
    code: s.code ? { value: s.code, discount: money(site, discount) } : null,
    total: money(site, goods - discount),
    ...(kinds.has('in_stock') && kinds.has('preorder') ? { note: shop(site).cart.mixed } : {}),
    returns: shop(site).cart.returns,
  }
}

export function addToCart(s: Session, site: SiteCode, body: { variantId: string; size: string; qty: number; rulesAccepted: boolean }) {
  const e = shop(site).errors
  const p = products.find((x) => x.id === body.variantId)
  if (!p) throw new Problem(404, 'not_found', e.notFound)
  if (p.status === 'out') throw new Problem(409, 'out_of_stock', e.out)
  if (!p.sizes.some((x) => x.label === body.size && x.available)) throw new Problem(409, 'size_unavailable', e.size, 'size')
  if (p.status === 'made_to_order' && !body.rulesAccepted) throw new Problem(422, 'rules_required', e.rules)
  const id = `${p.id}--${body.size}`
  const line = s.cart.find((l) => l.id === id)
  if (line) line.qty = Math.min(9, line.qty + body.qty)
  else s.cart.push({ id, productId: p.id, size: body.size, qty: body.qty })
  return cart(s, site)
}

export function changeCart(s: Session, site: SiteCode, body: { id: string; qty: number }) {
  s.cart = s.cart.map((l) => (l.id === body.id ? { ...l, qty: body.qty } : l)).filter((l) => l.qty > 0)
  return cart(s, site)
}

export function applyCode(s: Session, site: SiteCode, code: string) {
  const value = code.trim().toUpperCase()
  if (value && !DISCOUNT[value]) throw new Problem(422, 'code_unknown', shop(site).errors.code, 'code')
  s.code = value
  return cart(s, site)
}

/* ---------- оформление ---------- */
export function options(s: Session, site: SiteCode, country?: string | null, delivery?: string | null) {
  const t = shop(site)
  const place = t.countries.find((c: Texts) => c.code === country) ?? t.countries[0]
  const way = place.deliveries.find((d: Texts) => d.code === delivery) ?? place.deliveries[0]
  const { goods, discount } = totals(s, site)
  return {
    country: place.code,
    countries: t.countries.map(({ code, label }: Texts) => ({ code, label })),
    contacts: t.contacts,
    deliveries: place.deliveries.map((d: Texts) => ({ code: d.code, title: d.title, text: d.text, price: money(site, d.amount), fields: d.fields })),
    delivery: way.code,
    ...(place.deliveryNote ? { deliveryNote: place.deliveryNote } : {}),
    express: place.express,
    ...(t.paymentNote ? { paymentNote: t.paymentNote } : {}),
    payments: place.payments.map(({ code, title, text }: Texts) => ({ code, title, text })),
    consents: t.consents,
    submit: place.submit ?? t.submit,
    totals: { goods: money(site, goods), ...(discount ? { discount: money(site, discount) } : {}), delivery: money(site, way.amount), total: money(site, goods - discount + way.amount) },
  }
}

export function createOrder(s: Session, site: SiteCode, body: { country: string; delivery: string; payment: string; fields: Record<string, string>; consents: string[] }) {
  const e = shop(site).errors
  if (!s.cart.length) throw new Problem(409, 'cart_empty', e.cart)
  const o = options(s, site, body.country, body.delivery)
  const way = o.deliveries.find((d: Texts) => d.code === o.delivery)
  for (const field of [...o.contacts, ...way.fields]) {
    const value = body.fields[field.name]?.trim()
    if (field.required && !value) throw new Problem(422, 'required', e.required, field.name)
    if (field.type === 'email' && value && !/^\S+@\S+\.\S+$/.test(value)) throw new Problem(422, 'email', e.email, field.name)
  }
  for (const c of o.consents) if (!body.consents.includes(c.code)) throw new Problem(422, 'consent', c.error, c.code)
  const { goods, discount } = totals(s, site)
  const order: OrderRecord = {
    id: String(nextOrder++),
    site,
    createdAt: '2026-12-31',
    payment: 'unpaid',
    stage: 1,
    lines: s.cart,
    prices: s.cart.map((l) => priceOf(site, l.productId)),
    discount: goods ? discount : 0,
    delivery: { title: way.title, amount: way.price.amount },
    country: o.country,
  }
  s.orders.unshift(order)
  s.cart = []
  s.code = ''
  return { orderId: order.id, next: { type: 'redirect' as const, url: payUrl(order) } }
}

export const payUrl = (o: OrderRecord) => `/api/v1/demo-pay/${o.id}?site=${o.site}`

export function findOrder(s: Session, site: SiteCode, id: string) {
  const order = s.orders.find((o) => o.id === id)
  if (!order) throw new Problem(404, 'not_found', shop(site).errors.order, 'orderId')
  return order
}

export function orderView(o: OrderRecord, site: SiteCode) {
  const t = shop(site).order
  const now = o.payment === 'paid' ? o.stage : 1
  const key = o.payment !== 'paid' ? o.payment : now >= 5 ? 'done' : now >= 3 ? 'sent' : 'paid'
  const names = (status: string) => o.lines.map((l) => products.find((p) => p.id === l.productId)!).filter((p) => p.status === status).map((p) => p.text[site].name)
  const tips: string[] =
    o.payment !== 'paid'
      ? t.tips[o.payment === 'pending' ? 'pending' : 'failed']
      : [
          ...names('in_stock').map((x) => fill(names('preorder').length ? t.tips.first : t.tips.stock, { x })),
          ...names('preorder').map((x) => fill(t.tips.preorder, { x })),
          ...names('made_to_order').map((x) => fill(t.tips.made, { x })),
          ...t.tips.paid,
        ]
  const goods = o.lines.reduce((sum, l, i) => sum + o.prices[i]! * l.qty, 0)
  const place = shop(site).countries.find((c: Texts) => c.code === o.country)
  return {
    id: o.id,
    createdAt: o.createdAt,
    payment: o.payment,
    status: { label: t.status[key], tone: key === 'sent' || key === 'paid' ? 'now' : key === 'done' || key === 'pending' ? 'plain' : 'bad' },
    steps: t.steps.map((label: string, i: number) => ({ label: i === 1 && now < 2 ? t.pay : label, state: i < now ? 'done' : i === now ? 'now' : 'next' })),
    tips,
    items: o.lines.map((l, i) => lineView(site, l, o.prices[i])),
    delivery: { title: o.delivery.title, price: money(site, o.delivery.amount), ...(o.delivery.track ? { track: o.delivery.track } : {}) },
    total: money(site, goods - o.discount + o.delivery.amount),
    ...(o.payment === 'unpaid' || o.payment === 'failed' ? { payUrl: payUrl(o) } : {}),
    ...(place?.withdrawal && o.payment === 'paid' ? { withdrawal: { label: t.withdraw, href: `${prefix(site)}/withdraw/?order=${o.id}` } } : {}),
  }
}

/* ---------- вход и кабинет ---------- */
export const me = (s: Session) => ({ user: s.user, cartCount: s.cart.reduce((n, l) => n + l.qty, 0) })

/** Пользователь с заказами из макета. Подходит любая почта, пароль — demo-pass */
export function login(s: Session, site: SiteCode, email: string, password: string) {
  if (password !== 'demo-pass') throw new Problem(422, 'credentials', shop(site).errors.login, 'password')
  s.user = { name: 'Username', email }
  if (!s.orders.some((o) => o.id === '1048')) {
    const line = (productId: string, size: string): Line => ({ id: randomUUID(), productId, size, qty: 1 })
    const place = shop(site).countries.at(-1)
    const past = (id: string, createdAt: string, payment: OrderRecord['payment'], stage: number, l: Line, track?: string): OrderRecord => ({
      id, site, createdAt, payment, stage, lines: [l], prices: [priceOf(site, l.productId)], discount: 0, country: place.code,
      delivery: { title: place.deliveries[0].title, amount: 0, ...(track ? { track } : {}) },
    })
    s.orders.push(
      past('1052', '2026-12-30', 'unpaid', 1, line('nemeus-1-0', 'M')),
      past('1048', '2026-12-28', 'paid', 3, line('killar_1_0_rrraaen_red', 'L'), 'https://www.cdek.ru/ru/tracking'),
      past('1017', '2026-11-02', 'paid', 5, line('killar_1_0_rrraaen_red', 'L')),
    )
    s.appeals.push(...shop(site).appeals.history.map((x: Texts) => ({ ...x, status: { label: x.status, tone: x.tone } })))
  }
  return me(s)
}

export function requireUser(s: Session, site: SiteCode) {
  if (!s.user) throw new Problem(401, 'auth', shop(site).errors.auth)
  return s.user
}

export function account(s: Session, site: SiteCode) {
  const user = requireUser(s, site)
  const { level, exp, next, active } = shop(site).account
  const fresh = !s.orders.some((o) => o.payment === 'paid')
  const open = s.orders.map((o) => orderView(o, site)).filter((o) => o.steps.some((x: { state: string }) => x.state === 'now'))
  const waiting = open.some((o) => o.payUrl)
  return {
    user: { name: '', nick: user.name, email: user.email, phone: '', address: '', news: false, ...s.profile },
    level: { label: fresh ? '1' : level, exp: fresh ? 0 : exp, next },
    active: { count: open.length, text: active[!open.length ? 'none' : waiting ? 'waiting' : 'moving'] },
  }
}
export function saveProfile(s: Session, site: SiteCode, body: Texts) {
  s.user = { ...requireUser(s, site), email: body.email }
  s.profile = body
  return account(s, site)
}

export const appeals = (s: Session, site: SiteCode) => ({
  topics: shop(site).appeals.topics,
  items: s.appeals.map((a) => ({ id: a.id, topic: a.topic, ...(a.orderId ? { orderId: a.orderId } : {}), message: a.message, date: a.date, status: a.status })),
})
export function addAppeal(s: Session, site: SiteCode, body: { topic: string; orderId: string; message: string }) {
  s.appeals.unshift({ id: randomUUID(), ...body, date: '2026-12-31', status: { label: shop(site).appeals.sent, tone: 'now' } })
  return appeals(s, site)
}
