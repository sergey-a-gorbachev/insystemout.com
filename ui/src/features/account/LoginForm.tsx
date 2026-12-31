'use client'
import { useEffect, useState } from 'react'
import { announceCart, api } from '@/api/browser'
import type { Me } from '@/api/types'
import { useSite } from '@/i18n/SiteProvider'
import { useForm, type Rule } from '@/lib/useForm'
import { Alert } from '@/ui/Alert'
import { Button } from '@/ui/Button'
import { Check } from '@/ui/Check'
import { TextField } from '@/ui/Field'
import { Item } from '@/ui/List'
import { Section } from '@/ui/Section'
import { Tab } from '@/ui/Tab'
import { TextButton, TextLink } from '@/ui/TextLink'
import s from './account.module.css'
import { safeNext } from './next'

type Mode = 'login' | 'register' | 'reset'

/** Вход, регистрация и новый пароль: одна форма, набор полей зависит от режима */
export function LoginForm() {
  const { site, t, path } = useSite()
  const l = t.login
  const [mode, setMode] = useState<Mode>('login')
  const [visible, setVisible] = useState(false)
  const [consent, setConsent] = useState(false)
  const [news, setNews] = useState(false)
  const [sent, setSent] = useState(false)
  const { busy, errors, failure, field, ref, setErrors, submit, values } = useForm()
  const home = path('/personal/orders/')
  const enter = () => location.assign(safeNext(new URLSearchParams(location.search).get('next'), home))

  useEffect(() => {
    api<Me>(site, 'GET', '/me').then((me) => me.user && location.replace(home), () => {})
  }, [site, home])

  const change = (next: Mode) => () => {
    setMode(next)
    setSent(false)
    setErrors({})
  }
  const email: Rule = { name: 'email', email: true }
  const rules: Record<Mode, Rule[]> = {
    login: [email, { name: 'password' }],
    register: [{ name: 'name' }, email, { name: 'password', min: { length: 8, message: l.passwordHint } }],
    reset: [email],
  }
  const send = async () => {
    const { name = '', email: mail = '', password = '' } = values
    if (mode === 'reset') {
      await api(site, 'POST', '/auth/reset', { email: mail })
      return setSent(true)
    }
    const me = await api<Me>(site, 'POST', `/auth/${mode}`, mode === 'login' ? { email: mail, password } : { name, email: mail, password, consent, news })
    announceCart({ count: me.cartCount })
    enter()
  }
  const title = { login: l.title, register: l.register, reset: l.reset }[mode]
  const action = { login: l.enter, register: l.create, reset: l.send }[mode]

  return (
    <>
      <Section tone="steel" small>
        <h1 className="iso-display">{title}</h1>
      </Section>
      <div className={`iso-duo ${s.login}`}>
        <div>
          {mode !== 'reset' && (
            <div className={s.tabs} role="group" aria-label={l.tabs}>
              <Tab on={mode === 'login'} onClick={change('login')}>
                {l.title}
              </Tab>
              <Tab on={mode === 'register'} onClick={change('register')}>
                {l.register}
              </Tab>
            </div>
          )}
          {sent && <Alert tone="ok" style={{ marginBottom: 'var(--space-6)' }}>{l.sent}</Alert>}
          {failure && <Alert tone="error" style={{ marginBottom: 'var(--space-6)' }}>{failure}</Alert>}
          <form ref={ref} className="iso-form" noValidate onSubmit={submit(rules[mode], send, () => (mode === 'register' && !consent ? { consent: t.error.required } : ({} as Record<string, string>)))}>
            {mode === 'register' && <TextField label={l.nick} autoComplete="nickname" note={l.nickHint} {...field('name')} />}
            <TextField label={l.email} type="email" autoComplete="email" note={mode === 'reset' ? l.emailHint : undefined} {...field('email')} />
            {mode !== 'reset' && (
              <TextField
                label={l.password}
                type={visible ? 'text' : 'password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                note={mode === 'register' ? l.passwordHint : undefined}
                {...field('password')}
                action={
                  <button className="iso-field__btn" type="button" onClick={() => setVisible(!visible)}>
                    {visible ? l.hide : l.show}
                  </button>
                }
              />
            )}
            {mode === 'register' && (
              <div>
                <Check
                  name="consent"
                  checked={consent}
                  error={errors.consent}
                  onChange={(e) => {
                    setConsent(e.target.checked)
                    setErrors(({ consent: _, ...rest }) => rest)
                  }}
                >
                  {l.consent} <TextLink href={path('/service/codex/politics/#privacy')} target="_blank">{l.policy}</TextLink>
                </Check>
                <Check name="news" checked={news} onChange={(e) => setNews(e.target.checked)}>
                  {l.news}
                </Check>
              </div>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-4) var(--space-8)' }}>
              <Button type="submit" busy={busy}>
                {action}
              </Button>
              <TextButton onClick={change(mode === 'reset' ? 'login' : 'reset')}>{mode === 'reset' ? l.back : l.forgot}</TextButton>
            </div>
          </form>
        </div>
        <aside className="iso-panel">
          <h2 className="iso-h3" style={{ marginBottom: 'var(--space-6)' }}>
            {l.why}
          </h2>
          <div className="iso-body-l" style={{ display: 'grid', gap: 'var(--space-4)', paddingBottom: 'var(--space-4)' }}>
            {l.reasons.map((x) => (
              <Item key={x}>{x}</Item>
            ))}
          </div>
        </aside>
      </div>
    </>
  )
}
