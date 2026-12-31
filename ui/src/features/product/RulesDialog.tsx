'use client'
import type { Variant } from '@/api/types'
import { useSite } from '@/i18n/SiteProvider'
import { Button } from '@/ui/Button'
import { Dialog } from '@/ui/Dialog'
import { Item } from '@/ui/List'
import { TextButton, TextLink } from '@/ui/TextLink'
import s from './product.module.css'

type Props = { rules: NonNullable<Variant['rules']>; open: boolean; onAgree: () => void; onClose: () => void }

/** Условия персонального заказа: без согласия вещь в корзину не попадает */
export function RulesDialog({ rules, open, onAgree, onClose }: Props) {
  const { t } = useSite()
  return (
    <Dialog title={rules.title} open={open} onClose={onClose}>
      <p className={`${s.rules__lead} iso-body-l`}>
        {rules.lead}
      </p>
      <div className={s.rules}>
        {rules.items.map((x) => (
          <Item key={x}>{x}</Item>
        ))}
      </div>
      <p className={s.rules__more}>
        <TextLink href={rules.link.href}>{rules.link.label}</TextLink>
      </p>
      <div className={s.rules__actions}>
        <Button size="m" onClick={onAgree} autoFocus>
          {t.product.agree}
        </Button>
        <TextButton onClick={onClose}>{t.product.refuse}</TextButton>
      </div>
    </Dialog>
  )
}
