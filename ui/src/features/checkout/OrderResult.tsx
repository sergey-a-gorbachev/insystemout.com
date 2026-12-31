'use client'
import { useCallback, useEffect, useState } from 'react'
import { api, ApiError } from '@/api/browser'
import type { Order } from '@/api/types'
import { formatMoney } from '@/i18n/format'
import { useSite } from '@/i18n/SiteProvider'
import { Alert } from '@/ui/Alert'
import { ButtonLink } from '@/ui/Button'
import { Item } from '@/ui/List'
import { Section } from '@/ui/Section'
import { Steps } from '@/ui/Steps'
import { SmallLine, SumList } from '@/ui/Summary'
import { TextLink } from '@/ui/TextLink'
import s from './checkout.module.css'

const tones = { paid: 'lime', pending: 'steel', failed: 'deep', unpaid: 'deep' } as const

/** Страница после оплаты. Статус спрашиваем у API: адресу страницы не верим. */
export function OrderResult() {
  const { site, t, path } = useSite()
  const d = t.done
  const [order, setOrder] = useState<Order | null>(null)
  const [problem, setProblem] = useState('')
  const load = useCallback(() => {
    const id = new URLSearchParams(location.search).get('order') ?? ''
    if (!id) return Promise.reject(new ApiError(404, { code: 'not_found', message: d.missing }))
    return api<Order>(site, 'GET', `/orders/${encodeURIComponent(id)}`).then(setOrder)
  }, [site, d])
  useEffect(() => {
    load().catch((error) => setProblem((error instanceof ApiError && error.message) || t.error.offline))
  }, [load, t])

  if (!order)
    return (
      <div className={s.state}>
        {problem ? (
          <>
            <h1 className="iso-h1">{d.order}</h1>
            <Alert tone="error">{problem}</Alert>
            <ButtonLink href={path('/catalog/')}>{d.back}</ButtonLink>
          </>
        ) : (
          <h1 className="iso-h2" role="status">
            {d.loading}
          </h1>
        )}
      </div>
    )

  const failed = order.payment === 'failed' || order.payment === 'unpaid'
  const [title, lead] = d[order.payment === 'unpaid' ? 'failed' : order.payment]
  const money = (m: Order['total']) => formatMoney(site, m)
  return (
    <>
      <Section tone={tones[order.payment]} small>
        <div className={s.top}>
          <div>
            <p className="iso-lead" style={{ marginBottom: 'var(--space-3)' }}>
              {d.order} {order.id}
            </p>
            <h1 className="iso-h1">{title}</h1>
          </div>
          <p className="iso-lead" style={{ maxWidth: '44ch' }}>
            {lead}
          </p>
        </div>
        <div className={s.acts}>
          {failed && order.payUrl ? <ButtonLink variant="primary" href={order.payUrl}>{d.retry}</ButtonLink> : <ButtonLink href={path('/catalog/')}>{d.back}</ButtonLink>}
          <TextLink href={path(failed ? '/personal/appeals/' : '/personal/orders/')}>{failed ? d.write : d.open}</TextLink>
          {order.withdrawal && <TextLink href={order.withdrawal.href}>{order.withdrawal.label}</TextLink>}
        </div>
      </Section>
      <div className="iso-duo">
        <div>
          <h2 className="iso-h3" style={{ marginBottom: 'var(--space-6)' }}>
            {d.next}
          </h2>
          <Steps steps={order.steps} />
          <div className="iso-body-l" style={{ display: 'grid', gap: 'var(--space-3)', marginTop: 'var(--space-8)' }}>
            {order.tips.map((x) => (
              <Item key={x}>{x}</Item>
            ))}
          </div>
        </div>
        <aside className="iso-panel" aria-label={d.your}>
          <h2 className="iso-h3" style={{ marginBottom: 'var(--space-4)' }}>
            {d.your}
          </h2>
          {order.items.map((x) => (
            <SmallLine key={x.id} image={x.image} name={x.name} text={[x.version, x.size].filter((v) => v !== 'ONE').join(', ')} price={money(x.sum)} />
          ))}
          <div style={{ marginTop: 'var(--space-5)' }}>
            <SumList rows={[{ label: t.cart.delivery, value: money(order.delivery.price) }]} total={{ label: t.cart.total, value: money(order.total) }} />
          </div>
        </aside>
      </div>
    </>
  )
}
