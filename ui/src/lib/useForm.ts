'use client'
import { useRef, useState, type FormEvent } from 'react'
import { ApiError } from '@/api/browser'
import { useSite } from '@/i18n/SiteProvider'

type Values = Record<string, string>
export type Rule = { name: string; required?: boolean; email?: boolean; empty?: string; min?: { length: number; message: string } }

/** Проверка полей перед отправкой. Возвращает тексты ошибок по именам полей. */
export function validate(values: Values, rules: Rule[], messages: { required: string; email: string }) {
  const errors: Values = {}
  for (const { name, required = true, email, empty, min } of rules) {
    const value = values[name]?.trim() ?? ''
    if (!value) {
      if (required) errors[name] = empty ?? messages.required
    } else if (email && !/^\S+@\S+\.\S+$/.test(value)) errors[name] = messages.email
    else if (min && value.length < min.length) errors[name] = min.message
  }
  return errors
}

/**
 * Состояние формы: значения, ошибки, отправка. Ошибку сервера с field показывает у поля,
 * остальные — общим сообщением. После ошибки фокус встаёт на первое неверное поле.
 */
export function useForm(initial: Values = {}) {
  const { t } = useSite()
  const [values, setValues] = useState<Values>(initial)
  const [errors, setErrors] = useState<Values>({})
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)
  const ref = useRef<HTMLFormElement>(null)

  const set = (name: string, value: string) => {
    setValues((v) => ({ ...v, [name]: value }))
    setErrors(({ [name]: _, ...rest }) => rest)
  }
  const show = (next: Values) => {
    setErrors(next)
    requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus())
  }
  /** props для поля формы */
  const field = (name: string) => ({ name, value: values[name] ?? '', error: errors[name], onChange: (e: { target: { value: string } }) => set(name, e.target.value) })

  const submit = (rules: Rule[], send: () => Promise<void>, extra?: () => Values) => async (event: FormEvent) => {
    event.preventDefault()
    setFailure('')
    const found = { ...validate(values, rules, t.error), ...extra?.() }
    if (Object.keys(found).length) return show(found)
    setBusy(true)
    try {
      await send()
    } catch (error) {
      if (error instanceof ApiError && error.field) show({ [error.field]: error.message })
      else setFailure((error instanceof ApiError && error.message) || t.error.offline)
    } finally {
      setBusy(false)
    }
  }
  return { ref, values, errors, failure, busy, set, setErrors, field, submit }
}
