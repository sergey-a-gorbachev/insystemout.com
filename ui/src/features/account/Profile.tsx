'use client'
import { useState } from 'react'
import { api } from '@/api/browser'
import type { Account } from '@/api/types'
import { useSite } from '@/i18n/SiteProvider'
import { useForm } from '@/lib/useForm'
import { Alert } from '@/ui/Alert'
import { Button } from '@/ui/Button'
import { Check } from '@/ui/Check'
import { TextField } from '@/ui/Field'
import { TextButton, TextLink } from '@/ui/TextLink'
import s from './account.module.css'
import { AccountFrame } from './AccountFrame'
import { useAccountData } from './useAccount'

/** Мои данные: контакты, адрес и согласие на новости */
export function Profile() {
  const { t } = useSite()
  const { data, setData, problem } = useAccountData<Account>('/account')
  return (
    <AccountFrame account={data} section="profile">
      {problem && <Alert tone="error">{problem}</Alert>}
      {!data && !problem && <p role="status">{t.account.loading}</p>}
      {data && <ProfileForm user={data.user} onSaved={setData} />}
    </AccountFrame>
  )
}

function ProfileForm({ user, onSaved }: { user: Account['user']; onSaved: (next: Account) => void }) {
  const { site, t, path } = useSite()
  const a = t.account
  const { news: agreed, ...texts } = user
  const [news, setNews] = useState(agreed)
  const [message, setMessage] = useState('')
  const { ref, values, busy, failure, field, submit } = useForm(texts)

  const save = async () => {
    setMessage('')
    onSaved(await api<Account>(site, 'PATCH', '/account', { ...values, news }))
    setMessage(a.saved)
  }
  const newPassword = async () => {
    await api(site, 'POST', '/auth/reset', { email: user.email })
    setMessage(t.login.sent)
  }
  return (
    <>
      {failure && <Alert tone="error">{failure}</Alert>}
      {message && <Alert tone="ok" style={{ marginBottom: 'var(--space-6)' }}>{message}</Alert>}
      <form ref={ref} className="iso-form" noValidate onSubmit={submit([{ name: 'nick' }, { name: 'email', email: true }], save)}>
        <TextField label={a.name} width="half" autoComplete="name" {...field('name')} />
        <TextField label={a.nick} width="half" autoComplete="nickname" {...field('nick')} />
        <TextField label={a.email} width="half" type="email" autoComplete="email" {...field('email')} />
        <TextField label={a.phone} width="half" type="tel" autoComplete="tel" {...field('phone')} />
        <TextField label={a.address} autoComplete="street-address" {...field('address')} />
        <div>
          <Check name="news" checked={news} onChange={(e) => setNews(e.target.checked)}>
            {a.news}
          </Check>
        </div>
        <div className={s.acts} style={{ margin: 0 }}>
          <Button type="submit" busy={busy}>
            {a.save}
          </Button>
          <TextButton onClick={newPassword}>{a.password}</TextButton>
          <TextLink href={path('/personal/appeals/')}>{a.removeAccount}</TextLink>
        </div>
      </form>
    </>
  )
}
