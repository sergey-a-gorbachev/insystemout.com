'use client'
import { useEffect, useState } from 'react'
import { api } from '@/api/browser'
import type { Account, Appeals as Data } from '@/api/types'
import { formatDate } from '@/i18n/format'
import { useSite } from '@/i18n/SiteProvider'
import { useForm } from '@/lib/useForm'
import { Alert } from '@/ui/Alert'
import { Button } from '@/ui/Button'
import { SelectField, TextArea, TextField } from '@/ui/Field'
import { Status } from '@/ui/Steps'
import s from './account.module.css'
import { AccountFrame } from './AccountFrame'
import { useAccountData } from './useAccount'

export function Appeals() {
  const { site, t } = useSite()
  const a = t.account
  const account = useAccountData<Account>('/account')
  const { data, setData, problem } = useAccountData<Data>('/appeals')
  const [sent, setSent] = useState(false)
  const { ref, values, busy, failure, field, set, submit } = useForm()

  useEffect(() => {
    const query = new URLSearchParams(location.search)
    for (const [key, name] of [['order', 'orderId'], ['topic', 'topic']] as const) {
      const value = query.get(key)
      if (value) set(name, value)
    }
    // Номер заказа и тему берём из адреса один раз, при открытии
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const topic = values.topic ?? data?.topics[0]?.code ?? ''
  const send = async () => {
    setSent(false)
    setData(await api<Data>(site, 'POST', '/appeals', { topic, orderId: values.orderId ?? '', message: values.message ?? '' }))
    set('message', '')
    setSent(true)
  }
  const { error: _, ...topicField } = field('topic')
  return (
    <AccountFrame account={account.data} section="appeals">
      {(problem || failure) && <Alert tone="error">{problem || failure}</Alert>}
      {!data && !problem && <p role="status">{a.loading}</p>}
      {data && (
        <>
          {sent && <Alert tone="ok" style={{ marginBottom: 'var(--space-6)' }}>{a.sent}</Alert>}
          <form ref={ref} className="iso-form" noValidate onSubmit={submit([{ name: 'message' }], send)}>
            <SelectField label={a.topic} width="half" options={data.topics} {...topicField} value={topic} />
            <TextField label={a.orderNo} width="half" inputMode="numeric" {...field('orderId')} />
            <TextArea label={a.message} note={a.messageHint} {...field('message')} />
            <div>
              <Button type="submit" busy={busy}>
                {a.send}
              </Button>
            </div>
          </form>
          {data.items.length > 0 && (
            <>
              <h3 className="iso-h3" style={{ margin: 'var(--space-14) 0 var(--space-4)' }}>
                {a.history}
              </h3>
              <ul className={s.history}>
                {data.items.map((x) => (
                  <li key={x.id}>
                    <span>
                      <b className="iso-label">{data.topics.find((o) => o.code === x.topic)?.label}</b>
                      <span className="iso-small iso-muted" style={{ display: 'block' }}>
                        {formatDate(site, x.date)}
                      </span>
                      {x.message}
                    </span>
                    <Status {...x.status} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </AccountFrame>
  )
}
