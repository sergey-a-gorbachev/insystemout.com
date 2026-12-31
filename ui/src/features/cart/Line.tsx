import type { CartItem } from '@/api/types'
import { formatMoney } from '@/i18n/format'
import { useSite } from '@/i18n/SiteProvider'
import { Photo } from '@/ui/Photo'
import { Qty } from '@/ui/Qty'
import { Rare } from '@/ui/Rare'
import { SmartLink } from '@/ui/SmartLink'
import { TextButton } from '@/ui/TextLink'

export function Line({ item, onChange, onRemove }: { item: CartItem; onChange: (qty: number) => void; onRemove: () => void }) {
  const { site, t } = useSite()
  const c = t.cart
  return (
    <article className="iso-line">
      <SmartLink className="iso-line__photo" href={item.href} aria-label={item.name}>
        <Photo image={item.image} sizes="132px" className="iso-photo" />
      </SmartLink>
      <div>
        <h2 className="iso-title">
          <SmartLink href={item.href}>{item.name}</SmartLink>
        </h2>
        <p className="iso-muted" style={{ marginTop: 'var(--space-1)' }}>
          {item.version}
          {item.size !== 'ONE' && `, ${c.size} ${item.size}`}
        </p>
        <p className="iso-small iso-muted" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginTop: 'var(--space-1)' }}>
          <Rare level={item.level.code} />
          {item.level.label}
        </p>
        <p className="iso-small" style={{ marginTop: 'var(--space-2)' }}>
          {item.status}
        </p>
      </div>
      <div className="iso-line__price iso-title">{formatMoney(site, item.sum)}</div>
      <div className="iso-line__end">
        <Qty value={item.qty} max={item.max} labels={{ group: c.qty, less: c.less, more: c.more }} onChange={onChange} />
        <TextButton onClick={onRemove}>{c.remove}</TextButton>
      </div>
    </article>
  )
}
