import type { OrderCreated } from '@/api/types'

/**
 * Следующий шаг оплаты. Способ выбирает API, форма заказа о нём не знает.
 * redirect — страница банка. embedded — форма Stripe внутри сайта, подключим вместе со Stripe
 * (вид полей уже описан в design/stripe-appearance.js).
 */
export function startPayment(next: OrderCreated['next']) {
  if (next.type === 'redirect') return location.assign(next.url)
  throw new Error(`Оплата ${next.provider} ещё не подключена`)
}
