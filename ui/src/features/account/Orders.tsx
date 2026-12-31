'use client'
import { useState } from 'react'
import type { Account, Order } from '@/api/types'
import { formatDate, formatMoney } from '@/i18n/format'
import { useSite } from '@/i18n/SiteProvider'
import { AccordionMark } from '@/ui/Accordion'
import { Alert } from '@/ui/Alert'
import { ButtonLink } from '@/ui/Button'
import { Status, Steps } from '@/ui/Steps'
import { SmallLine } from '@/ui/Summary'
import { TextLink } from '@/ui/TextLink'
import s from './account.module.css'
import { AccountFrame } from './AccountFrame'
import { useAccountData } from './useAccount'

export function Orders() {
  const { t, path } = useSite()
  const a = t.account
  const account = useAccountData<Account>('/account')
  const orders = useAccountData<Order[]>('/orders')
  const [opened, setOpened] = useState<string | null>(null)
  const list = orders.data
  const current = opened ?? list?.[0]?.id
  const active = list?.filter((o) => o.steps.some((x) => x.state === 'now')).length

  return (
    <AccountFrame account={account.data} active={active} section="orders">
      {orders.problem && <Alert tone="error">{orders.problem}</Alert>}
      {!list && !orders.problem && <p role="status">{a.loading}</p>}
      {list?.length === 0 && (
        <>
          <p className="iso-title">{a.empty}</p>
          <p className="iso-body-l" style={{ margin: 'var(--space-3) 0 var(--space-8)', maxWidth: '52ch' }}>
            {a.emptyText}
          </p>
          <ButtonLink href={path('/catalog/')}>{a.choose}</ButtonLink>
        </>
      )}
      {list?.map((o) => (
        <OrderRow key={o.id} order={o} open={o.id === current} onToggle={() => setOpened(o.id === current ? '' : o.id)} />
      ))}
    </AccountFrame>
  )
}

function OrderRow({ order: o, open, onToggle }: { order: Order; open: boolean; onToggle: () => void }) {
  const { site, t, path } = useSite()
  const a = t.account
  const finished = o.steps.every((x) => x.state === 'done')
  return (
    <div className={s.ord}>
      <button className={s.ordh} type="button" aria-expanded={open} onClick={onToggle}>
        <span className="iso-title">{o.id}</span>
        <span>
          <span className="iso-label" style={{ display: 'block' }}>
            {formatMoney(site, o.total)}
          </span>
          <span className="iso-small iso-muted">{formatDate(site, o.createdAt)}</span>
        </span>
        <Status {...o.status} />
        <AccordionMark open={open} />
      </button>
      {open && (
        <div className={s.ordb}>
          <div style={{ marginBottom: 'var(--space-6)' }}>
            <Steps steps={o.steps} />
          </div>
          {o.items.map((x) => (
            <SmallLine key={x.id} image={x.image} name={x.name} text={[x.version, x.size].filter((v) => v !== 'ONE').join(', ')} price={formatMoney(site, x.sum)} />
          ))}
          <div className={s.acts}>
            {o.payUrl && (
              <ButtonLink size="m" href={o.payUrl}>
                {a.pay}
              </ButtonLink>
            )}
            {o.delivery.track && !finished && (
              <ButtonLink size="m" href={o.delivery.track}>
                {a.track}
              </ButtonLink>
            )}
            {finished && (
              <ButtonLink size="m" href={path(`/personal/appeals/?order=${o.id}`)}>
                {a.giveBack}
              </ButtonLink>
            )}
            <TextLink href={path(`/personal/appeals/?order=${o.id}&topic=order`)}>{a.ask}</TextLink>
            {o.withdrawal && <TextLink href={o.withdrawal.href}>{o.withdrawal.label}</TextLink>}
          </div>
        </div>
      )}
    </div>
  )
}
