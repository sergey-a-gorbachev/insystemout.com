'use client'
import { useCallback, useEffect, useState } from 'react'
import { announceCart, api, ApiError } from '@/api/browser'
import type { Cart, CheckoutOptions, FormField, Me, OrderCreated } from '@/api/types'
import { formatMoney } from '@/i18n/format'
import { useSite } from '@/i18n/SiteProvider'
import { useForm } from '@/lib/useForm'
import { Alert } from '@/ui/Alert'
import { Button, ButtonLink } from '@/ui/Button'
import { Check, Pick } from '@/ui/Check'
import { SelectField, TextArea, TextField } from '@/ui/Field'
import { Icon } from '@/ui/Icon'
import { SmallLine, SumList } from '@/ui/Summary'
import { TextLink } from '@/ui/TextLink'
import s from './checkout.module.css'
import { startPayment } from './payment'

/**
 * Оформление. Страны, поля, доставку, оплату, согласия и суммы присылает API,
 * поэтому форма одна для всех стран. Введённое остаётся при смене страны.
 */
export function CheckoutForm() {
  const { site, t, path } = useSite()
  const c = t.checkout
  const [cart, setCart] = useState<Cart | null>(null)
  const [me, setMe] = useState<Me | null>(null)
  const [options, setOptions] = useState<CheckoutOptions | null>(null)
  const [payment, setPayment] = useState('')
  const [call, setCall] = useState(false)
  const [agreed, setAgreed] = useState<string[]>([])
  const [problem, setProblem] = useState('')
  const { busy, errors, failure, field, ref, setErrors, submit, values } = useForm()

  const load = useCallback(
    async (country = '', delivery = '') => {
      const next = await api<CheckoutOptions>(site, 'GET', `/checkout/options?${new URLSearchParams({ country, delivery })}`)
      setOptions(next)
      setPayment((old) => (next.payments.some((p) => p.code === old) ? old : (next.payments[0]?.code ?? '')))
    },
    [site],
  )
  const fail = useCallback((error: unknown) => setProblem((error instanceof ApiError && error.message) || t.error.offline), [t])
  useEffect(() => {
    Promise.all([api<Cart>(site, 'GET', '/cart').then(setCart), api<Me>(site, 'GET', '/me').then(setMe), Promise.resolve().then(() => load())]).catch(fail)
  }, [site, load, fail])

  if (problem && !options)
    return (
      <div className={s.state}>
        <Alert tone="error">{problem}</Alert>
        <Button onClick={() => location.reload()}>{t.error.retry}</Button>
      </div>
    )
  if (!cart || !options)
    return (
      <p className={`${s.state} iso-lead`} role="status">
        {t.cart.loading}
      </p>
    )
  if (!cart.items.length)
    return (
      <div className={s.state}>
        <h2 className="iso-h2">{t.cart.empty}</h2>
        <ButtonLink href={path('/catalog/')}>{t.cart.catalog}</ButtonLink>
      </div>
    )

  const money = (m: Cart['total']) => formatMoney(site, m)
  const delivery = options.deliveries.find((d) => d.code === options.delivery)
  const fields = [...options.contacts, ...(delivery?.fields ?? [])]
  const pick = (country: string, way: string) => load(country, way).catch(fail)

  const inputs = (list: FormField[]) =>
    list.map((f) => <TextField key={f.name} label={f.label} type={f.type} autoComplete={f.autocomplete} width={f.width} note={f.hint} required={f.required} {...field(f.name)} />)

  const send = async () => {
    const body = { country: options.country, delivery: options.delivery, payment, comment: values.comment ?? '', call, consents: agreed, fields: Object.fromEntries(fields.map((f) => [f.name, values[f.name] ?? ''])) }
    const { next } = await api<OrderCreated>(site, 'POST', '/orders', body)
    announceCart({ count: 0 })
    startPayment(next)
  }
  const rules = fields.map((f) => ({ name: f.name, required: f.required, email: f.type === 'email' }))
  const missing = () => Object.fromEntries(options.consents.filter((x) => !agreed.includes(x.code)).map((x) => [x.code, x.error]))
  const wrong = Object.keys(errors).length > 0

  return (
    <form ref={ref} className="iso-duo" noValidate onSubmit={submit(rules, send, missing)}>
      <div>
        {(wrong || failure || problem) && (
          <div style={{ marginBottom: 'var(--space-8)' }}>
            <Alert tone="error">{failure || problem || c.check}</Alert>
          </div>
        )}
        {options.express.length > 0 && (
          <section className={s.part}>
            <h2 className="iso-h3">{c.express}</h2>
            <div className={s.fast}>
              {options.express.map((name) => (
                <Button key={name} size="m" type="submit">
                  {name}
                </Button>
              ))}
            </div>
            <div className={s.or}>{c.or}</div>
          </section>
        )}
        <section className={s.part}>
          <h2 className="iso-h3">{c.you}</h2>
          <div className="iso-form">{inputs(options.contacts)}</div>
          {!me?.user && (
            <p style={{ marginTop: 'var(--space-4)' }}>
              {c.haveAccount} <TextLink href={path('/personal/')}>{c.login}</TextLink>
            </p>
          )}
        </section>
        <section className={s.part}>
          <h2 className="iso-h3">{c.delivery}</h2>
          <div className="iso-form">
            {options.countries.length > 1 && <SelectField label={c.country} autoComplete="country" value={options.country} onChange={(e) => pick(e.target.value, '')} options={options.countries} />}
            {inputs(delivery?.fields ?? [])}
          </div>
          <div className="iso-stack" role="radiogroup" aria-label={c.way} style={{ marginTop: 'var(--space-6)' }}>
            {options.deliveries.map((d) => (
              <Pick key={d.code} name="delivery" title={d.title} text={d.text} end={money(d.price)} checked={d.code === options.delivery} onChange={() => pick(options.country, d.code)} />
            ))}
          </div>
          {options.deliveryNote && (
            <p className="iso-note" style={{ marginTop: 'var(--space-4)' }}>
              {options.deliveryNote}
            </p>
          )}
        </section>
        <section className={s.part}>
          <h2 className="iso-h3">{c.payment}</h2>
          <div className="iso-stack" role="radiogroup" aria-label={c.pay}>
            {options.payments.map((p) => (
              <Pick key={p.code} name="payment" title={p.title} text={p.text} checked={p.code === payment} onChange={() => setPayment(p.code)} />
            ))}
          </div>
          {options.paymentNote && (
            <p className={`${s.lockline} iso-small`}>
              <Icon name="lock" size={20} />
              {options.paymentNote}
            </p>
          )}
        </section>
        <section className={s.part}>
          <h2 className="iso-h3">{c.comment}</h2>
          <TextArea label={c.commentLabel} {...field('comment')} />
          <div style={{ marginTop: 'var(--space-4)' }}>
            <Check name="call" checked={call} onChange={(e) => setCall(e.target.checked)}>
              {c.call}
            </Check>
            {options.consents.map((x) => (
              <Check
                key={x.code}
                name={x.code}
                error={errors[x.code]}
                checked={agreed.includes(x.code)}
                onChange={(e) => {
                  setAgreed(e.target.checked ? [...agreed, x.code] : agreed.filter((code) => code !== x.code))
                  setErrors(({ [x.code]: _, ...rest }) => rest)
                }}
              >
                {x.parts.map((part) => (typeof part === 'string' ? part : <TextLink key={part.href} href={part.href} target="_blank">{part.label}</TextLink>))}
              </Check>
            ))}
          </div>
        </section>
      </div>
      <aside className="iso-panel iso-panel--stick" aria-label={c.order}>
        <h2 className="iso-h3" style={{ marginBottom: 'var(--space-4)' }}>
          {c.order}
        </h2>
        {cart.items.map((x) => (
          <SmallLine key={x.id} image={x.image} name={x.name} text={[x.version, x.size, x.qty > 1 && `× ${x.qty}`].filter((v) => v && v !== 'ONE').join(', ')} price={money(x.sum)} />
        ))}
        <div style={{ margin: 'var(--space-5) 0 var(--space-6)' }}>
          <SumList
            rows={[
              { label: t.cart.goods, value: money(options.totals.goods) },
              ...(options.totals.discount ? [{ label: t.cart.discount, value: `\u2212${money(options.totals.discount)}` }] : []),
              { label: t.cart.delivery, value: money(options.totals.delivery) },
            ]}
            total={{ label: t.cart.total, value: money(options.totals.total) }}
          />
        </div>
        <Button type="submit" variant="primary" wide busy={busy}>
          {options.submit}
        </Button>
        <p className="iso-small iso-muted" style={{ marginTop: 'var(--space-4)' }}>
          {c.mail}
        </p>
      </aside>
    </form>
  )
}
