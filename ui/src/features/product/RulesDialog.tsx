'use client'
import type { Variant } from '@/api/types'
import { useSite } from '@/i18n/SiteProvider'
import { Button } from '@/ui/Button'
import { Dialog } from '@/ui/Dialog'
import { Item } from '@/ui/List'
import { TextButton, TextLink } from '@/ui/TextLink'

type Props = { rules: NonNullable<Variant['rules']>; open: boolean; onAgree: () => void; onClose: () => void }

/** Условия персонального заказа: без согласия вещь в корзину не попадает */
export function RulesDialog({ rules, open, onAgree, onClose }: Props) {
  const { t } = useSite()
  return (
    <Dialog title={rules.title} open={open} onClose={onClose}>
      <p className="iso-body-l" style={{ margin: 'var(--space-4) 0 var(--space-5)' }}>
        {rules.lead}
      </p>
      <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
        {rules.items.map((x) => (
          <Item key={x}>{x}</Item>
        ))}
      </div>
      <p style={{ marginTop: 'var(--space-5)' }}>
        <TextLink href={rules.link.href}>{rules.link.label}</TextLink>
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-3) var(--space-6)', marginTop: 'var(--space-5)' }}>
        <Button size="m" onClick={onAgree} autoFocus>
          {t.product.agree}
        </Button>
        <TextButton onClick={onClose}>{t.product.refuse}</TextButton>
      </div>
    </Dialog>
  )
}
