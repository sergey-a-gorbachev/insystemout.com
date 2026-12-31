'use client'
import { useCallback, useEffect, useState } from 'react'
import { announceCart, api, ApiError } from '@/api/browser'
import type { Cart, CartItem } from '@/api/types'
import { fill, formatMoney } from '@/i18n/format'
import { useSite } from '@/i18n/SiteProvider'
import { Alert } from '@/ui/Alert'
import { Button, ButtonLink } from '@/ui/Button'
import { TextButton } from '@/ui/TextLink'
import { SumList } from '@/ui/Summary'
import s from './cart.module.css'
import { CheatCode } from './CheatCode'
import { Line } from './Line'

export function CartView() {
  const { site, t, path } = useSite()
  const c = t.cart
  const [cart, setCart] = useState<Cart | null>(null)
  const [removed, setRemoved] = useState<CartItem | null>(null)
  const [problem, setProblem] = useState('')

  const show = useCallback((next: Cart) => {
    setCart(next)
    announceCart(next)
  }, [])
  const run = useCallback(
    async (request: () => Promise<Cart>) => {
      setProblem('')
      try {
        show(await request())
        return true
      } catch (error) {
        setProblem((error instanceof ApiError && error.message) || t.error.offline)
        return false
      }
    },
    [show, t],
  )
  const load = useCallback(() => run(() => api<Cart>(site, 'GET', '/cart')), [run, site])
  useEffect(() => {
    void Promise.resolve().then(load)
  }, [load])

  const change = (item: CartItem, qty: number) => run(() => api<Cart>(site, 'PATCH', '/cart/items', { id: item.id, qty }))
  const remove = async (item: CartItem) => {
    if (await change(item, 0)) setRemoved(item)
  }
  const undo = async () => {
    if (!removed) return
    const [variantId, size] = removed.id.split('--')
    // Правила персонального заказа покупатель уже принял, когда добавлял вещь
    if (await run(() => api<Cart>(site, 'POST', '/cart/items', { variantId, size, qty: removed.qty, rulesAccepted: true }))) setRemoved(null)
  }

  if (!cart)
    return (
      <div className={s.void}>
        {problem ? (
          <>
            <Alert tone="error">{problem}</Alert>
            <Button onClick={load}>{t.error.retry}</Button>
          </>
        ) : (
          <p className="iso-lead" role="status">
            {c.loading}
          </p>
        )}
      </div>
    )

  if (!cart.items.length)
    return (
      <div className={s.void}>
        <h2 className="iso-h2">{c.empty}</h2>
        <p className="iso-lead" style={{ maxWidth: '44ch' }}>
          {c.emptyText}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <ButtonLink href={path('/catalog/')}>{c.catalog}</ButtonLink>
          {removed && <TextButton onClick={undo}>{c.undoAll}</TextButton>}
        </div>
      </div>
    )

  const money = (m: Cart['total']) => formatMoney(site, m)
  return (
    <div className="iso-duo">
      <div>
        {problem && <Alert tone="error">{problem}</Alert>}
        {removed && (
          <Alert>
            <span>{fill(c.removed, { x: removed.name })}</span>
            <TextButton onClick={undo}>{c.undo}</TextButton>
          </Alert>
        )}
        {cart.items.map((item) => (
          <Line key={item.id} item={item} onChange={(qty) => change(item, qty)} onRemove={() => remove(item)} />
        ))}
        {cart.note && (
          <p className="iso-note" style={{ marginTop: 'var(--space-6)' }}>
            {cart.note}
          </p>
        )}
      </div>
      <aside className="iso-panel iso-panel--stick" aria-label={c.summary}>
        <h2 className="iso-h3">{c.summary}</h2>
        <CheatCode applied={cart.code?.value ?? ''} onApplied={show} />
        <div style={{ margin: 'var(--space-6) 0' }}>
          <SumList
            rows={[{ label: c.goods, value: money(cart.goods) }, ...(cart.code ? [{ label: `${c.discount}, ${cart.code.value}`, value: `\u2212${money(cart.code.discount)}` }] : []), { label: c.delivery, value: c.later }]}
            total={{ label: c.total, value: money(cart.total) }}
          />
        </div>
        <ButtonLink variant="primary" wide href={path('/cart/order/')}>
          {c.checkout}
        </ButtonLink>
        {cart.returns && (
          <p className="iso-small iso-muted" style={{ marginTop: 'var(--space-4)' }}>
            {cart.returns}
          </p>
        )}
      </aside>
    </div>
  )
}
