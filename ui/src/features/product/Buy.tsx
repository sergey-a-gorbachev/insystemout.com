'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { announceCart, api, ApiError } from '@/api/browser'
import type { Cart, Link, Variant } from '@/api/types'
import { fill } from '@/i18n/format'
import { useSite } from '@/i18n/SiteProvider'
import { canBuy, priceText } from '@/lib/product'
import { Alert } from '@/ui/Alert'
import { Button } from '@/ui/Button'
import { cx } from '@/ui/cx'
import { SizePicker } from '@/ui/SizePicker'
import { TextLink } from '@/ui/TextLink'
import { RulesDialog } from './RulesDialog'
import { StockAlert } from './StockAlert'

const ONE_SIZE = 'ONE'
const startSize = (v: Variant) => (v.sizes.find((x) => x.label === 'M' && x.available) ?? v.sizes.find((x) => x.available) ?? v.sizes[0])?.label ?? ''

/** Размер, цена и покупка. Что показать на кнопке, решает статус вещи из API. */
export function Buy({ variant, sizeChart }: { variant: Variant; sizeChart: Link }) {
  const { site, t, path } = useSite()
  const router = useRouter()
  const [size, setSize] = useState(startSize(variant))
  const [added, setAdded] = useState(false)
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const p = t.product
  const available = canBuy(variant)

  const add = async (rulesAccepted: boolean) => {
    setAsking(false)
    setBusy(true)
    setProblem('')
    try {
      announceCart(await api<Cart>(site, 'POST', '/cart/items', { variantId: variant.id, size, rulesAccepted }))
      setAdded(true)
    } catch (error) {
      setProblem((error instanceof ApiError && error.message) || t.error.offline)
    } finally {
      setBusy(false)
    }
  }
  const act = () => {
    if (added) router.push(path('/cart/'))
    else if (variant.rules) setAsking(true)
    else add(false)
  }
  const oneSize = size === ONE_SIZE
  const label = added ? fill(p.inCart, { size }) : fill(variant.status === 'preorder' ? p.preorder : variant.status === 'made_to_order' ? p.order : p.buy, { size: oneSize ? '' : size })

  return (
    <>
      {!oneSize && (
        <div style={{ display: 'grid', gap: 'var(--size-gap, 0px)' }}>
          <div className="iso-pair">
            <span>{p.size}</span>
            <TextLink lime href={sizeChart.href}>
              {sizeChart.label}
            </TextLink>
          </div>
          <SizePicker
            label={p.size}
            sizes={available ? variant.sizes : variant.sizes.map((x) => ({ ...x, available: true }))}
            value={size}
            onChange={(next) => {
              setSize(next)
              setAdded(false)
            }}
          />
        </div>
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-4) var(--space-8)' }}>
        <div>
          <div className={cx(available ? 'iso-price' : 'iso-title')}>{priceText(variant, site, t)}</div>
          {available && <div className="iso-small iso-muted">{variant.statusLabel}</div>}
        </div>
        {available && (
          <Button variant="primary" busy={busy} onClick={act} style={{ flex: '1 1 260px' }}>
            <span aria-live="polite">{label.trim()}</span>
          </Button>
        )}
      </div>
      {!available && <StockAlert variantId={variant.id} size={size} />}
      {problem && <Alert tone="error">{problem}</Alert>}
      {variant.rules && <RulesDialog rules={variant.rules} open={asking} onAgree={() => add(true)} onClose={() => setAsking(false)} />}
    </>
  )
}
