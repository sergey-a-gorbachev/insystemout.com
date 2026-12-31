import type { SiteCode } from '@/config/sites'
import type { ApiErrorBody, Cart } from './types'

/** Ошибка API: field подсказывает, какое поле формы подсветить */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly field?: string
  constructor(status: number, body: ApiErrorBody) {
    super(body.message)
    this.status = status
    this.code = body.code
    this.field = body.field
  }
}

/** Запрос из браузера: корзина, заказ, кабинет. Идёт на свой домен, вход держится на cookie HttpOnly. */
export async function api<T>(site: SiteCode, method: 'GET' | 'POST' | 'PATCH', path: string, body?: unknown): Promise<T> {
  const url = new URL(`/api/v1${path}`, location.origin)
  url.searchParams.set('site', site)
  let response: Response
  try {
    response = await fetch(url, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
  } catch {
    throw new ApiError(0, { code: 'offline', message: '' })
  }
  const data = await response.json().catch(() => ({ code: 'internal', message: '' }))
  if (!response.ok) throw new ApiError(response.status, data)
  return data as T
}

/* Счётчик в шапке узнаёт о корзине через событие: шапка и корзина не зависят друг от друга */
const EVENT = 'iso:cart'
export const announceCart = (cart: Pick<Cart, 'count'>) => window.dispatchEvent(new CustomEvent(EVENT, { detail: cart.count }))
export function onCartChange(listener: (count: number) => void) {
  const handler = (event: Event) => listener((event as CustomEvent<number>).detail)
  window.addEventListener(EVENT, handler)
  return () => window.removeEventListener(EVENT, handler)
}
