'use client'
import { useState } from 'react'
import { api } from '@/api/browser'
import { fill } from '@/i18n/format'
import { useSite } from '@/i18n/SiteProvider'
import { useForm } from '@/lib/useForm'
import { Alert } from '@/ui/Alert'
import { Button } from '@/ui/Button'
import { TextField } from '@/ui/Field'
import s from './product.module.css'

/** «Сообщить о поступлении» для вещи без остатка */
export function StockAlert({ variantId, size }: { variantId: string; size: string }) {
  const { site, t } = useSite()
  const p = t.product
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState('')
  const { ref, values, busy, failure, field, submit } = useForm()
  if (done) return <Alert tone="ok">{fill(p.notifyDone, { email: done })}</Alert>
  if (!open)
    return (
      <Button variant="primary" onClick={() => setOpen(true)}>
        {p.notify}
      </Button>
    )
  const send = async () => {
    const email = values.email ?? ''
    await api(site, 'POST', '/stock-alerts', { variantId, size, email })
    setDone(email)
  }
  return (
    <form ref={ref} noValidate onSubmit={submit([{ name: 'email', email: true }], send)} className={s.notify}>
      {failure && <Alert tone="error">{failure}</Alert>}
      <TextField label={p.email} type="email" autoComplete="email" autoFocus note={p.notifyText} {...field('email')} />
      <Button type="submit" variant="primary" busy={busy}>
        {p.notifySend}
      </Button>
    </form>
  )
}
