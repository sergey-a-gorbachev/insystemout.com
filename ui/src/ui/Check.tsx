import type { ComponentProps, ReactNode } from 'react'
import { cx } from './cx'

/** Флажок с подписью. Ссылки внутри подписи остаются ссылками. */
export function Check({ error, children, ...input }: ComponentProps<'input'> & { error?: string; children: ReactNode }) {
  return (
    <>
      <label className={cx('iso-check', error && 'is-error')}>
        <input type="checkbox" {...input} aria-invalid={error ? true : undefined} />
        <span>{children}</span>
      </label>
      {error && (
        <p className="iso-small" role="alert" style={{ color: 'var(--error)' }}>
          {error}
        </p>
      )}
    </>
  )
}

/** Выбор одного: доставка, оплата */
export function Pick({ title, text, end, ...input }: ComponentProps<'input'> & { title: string; text: string; end?: string }) {
  return (
    <label className="iso-pick">
      <input type="radio" {...input} />
      <span className="iso-pick__text">
        <b className="iso-label">{title}</b>
        <small>{text}</small>
      </span>
      {end && <span className="iso-label iso-nowrap">{end}</span>}
    </label>
  )
}
