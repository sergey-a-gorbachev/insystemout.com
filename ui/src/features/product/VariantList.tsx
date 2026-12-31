import type { Variant } from '@/api/types'
import type { SiteCode } from '@/config/sites'
import type { Dictionary } from '@/i18n'
import { priceText } from '@/lib/product'
import { Photo } from '@/ui/Photo'
import { Rare } from '@/ui/Rare'
import { SmartLink } from '@/ui/SmartLink'

/** Версии модели. Каждая — своя страница со своим адресом, поэтому выбор это ссылка. */
export function VariantList({ variants, current, site, t }: { variants: Variant[]; current: string; site: SiteCode; t: Dictionary }) {
  return (
    <div>
      <div style={{ marginBottom: 'var(--space-2)' }}>{t.product.version}</div>
      <nav className="iso-stack" aria-label={t.product.version}>
        {variants.map((v) => (
          <SmartLink key={v.id} className="iso-option iso-option--photo" href={v.href} aria-current={v.id === current ? 'page' : undefined}>
            <Photo image={{ ...v.images[0]!, alt: '' }} sizes="64px" />
            <span style={{ flex: 1 }}>
              <span className="iso-subtitle" style={{ display: 'block' }}>
                {v.version}
              </span>
              <span className="iso-small" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <Rare level={v.level.code} />
                {v.level.label}
              </span>
            </span>
            <span className="iso-label iso-nowrap">{priceText(v, site, t)}</span>
          </SmartLink>
        ))}
      </nav>
    </div>
  )
}
