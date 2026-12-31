'use client'
import { useEffect, useState } from 'react'
import { api } from '@/api/browser'
import type { BlockOf, WithdrawalDone } from '@/api/types'
import { fill, formatDate } from '@/i18n/format'
import { useSite } from '@/i18n/SiteProvider'
import { useForm } from '@/lib/useForm'
import { Alert } from '@/ui/Alert'
import { Button } from '@/ui/Button'
import { TextArea, TextField } from '@/ui/Field'
import { Item } from '@/ui/List'
import { Section } from '@/ui/Section'
import { SpecList } from '@/ui/Spec'
import { TextButton } from '@/ui/TextLink'

/** Отказ от договора в два шага: данные, затем подтверждение */
export function WithdrawalForm({ block }: { block: BlockOf<'withdrawal'> }) {
  const { site, t } = useSite()
  const w = t.withdraw
  const [checking, setChecking] = useState(false)
  const [done, setDone] = useState<WithdrawalDone | null>(null)
  const { ref, values, failure, busy, field, set, submit } = useForm()

  useEffect(() => {
    const order = new URLSearchParams(location.search).get('order')
    if (order) set('orderId', order)
    // Номер заказа берём из адреса один раз, при открытии
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const rules = [{ name: 'name' }, { name: 'orderId' }, { name: 'email', email: true }]
  return (
    <>
      <Section tone="steel" small>
        <div className="iso-head">
          <h1 className="iso-h1">{block.title}</h1>
          <p className="iso-lead" style={{ maxWidth: '44ch' }}>
            {block.text}
          </p>
        </div>
      </Section>
      <div className="iso-duo">
        <div>
          {failure && <Alert tone="error">{failure}</Alert>}
          {done ? (
            <Alert tone="ok">{fill(w.done, { date: formatDate(site, done.receivedAt), email: done.email })}</Alert>
          ) : checking ? (
            <>
              <h2 className="iso-h3" style={{ marginBottom: 'var(--space-6)' }}>
                {w.check}
              </h2>
              <div className="iso-info" style={{ clipPath: 'none' }}>
                <SpecList items={[[w.name, values.name], [w.order, values.orderId], [w.email, values.email], [w.items, values.items]].flatMap(([name, value]) => (name && value ? [{ name, value }] : []))} />
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-4) var(--space-8)', marginTop: 'var(--space-8)' }}>
                <Button busy={busy} onClick={submit(rules, async () => setDone(await api<WithdrawalDone>(site, 'POST', '/withdrawals', values)))}>
                  {w.confirm}
                </Button>
                <TextButton onClick={() => setChecking(false)}>{w.change}</TextButton>
              </div>
            </>
          ) : (
            <form ref={ref} className="iso-form" noValidate onSubmit={submit(rules, async () => setChecking(true))}>
              <TextField label={w.name} autoComplete="name" {...field('name')} />
              <TextField label={w.order} width="half" inputMode="numeric" {...field('orderId')} />
              <TextField label={w.email} width="half" type="email" autoComplete="email" note={w.emailHint} {...field('email')} />
              <TextArea label={w.items} {...field('items')} />
              <div>
                <Button type="submit">{w.submit}</Button>
              </div>
            </form>
          )}
        </div>
        <aside className="iso-panel">
          <h2 className="iso-h3" style={{ marginBottom: 'var(--space-6)' }}>
            {block.next.title}
          </h2>
          <div className="iso-body-l" style={{ display: 'grid', gap: 'var(--space-5)', paddingBottom: 'var(--space-5)' }}>
            {block.next.items.map((x, i) => (
              <Item key={x} marker="number" number={i + 1} slate>
                {x}
              </Item>
            ))}
          </div>
        </aside>
      </div>
    </>
  )
}
