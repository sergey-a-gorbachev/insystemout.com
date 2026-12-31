'use client'
import { api } from '@/api/browser'
import type { Cart } from '@/api/types'
import { useSite } from '@/i18n/SiteProvider'
import { useForm } from '@/lib/useForm'
import { TextField } from '@/ui/Field'
import s from './cart.module.css'

export function CheatCode({ applied, onApplied }: { applied: string; onApplied: (cart: Cart) => void }) {
  const { site, t } = useSite()
  const { ref, values, failure, field, submit } = useForm({ code: applied })
  const { error, ...code } = field('code')
  return (
    <form ref={ref} className={s.code} noValidate onSubmit={submit([{ name: 'code', required: false }], async () => onApplied(await api<Cart>(site, 'POST', '/cart/code', { code: values.code ?? '' })))}>
      <TextField
        label={t.cart.code}
        autoComplete="off"
        error={error}
        {...code}
        action={
          <button className="iso-field__btn" type="submit">
            {t.cart.apply}
          </button>
        }
      />
      {failure && <p role="alert">{failure}</p>}
    </form>
  )
}
