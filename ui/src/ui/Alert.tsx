import type { ReactNode } from 'react'
import { cx } from './cx'

/** Сообщение. Ошибку диктор читает сразу, остальное — когда освободится. */
export function Alert({ tone, children, className }: { tone?: 'ok' | 'error'; children: ReactNode; className?: string }) {
  return (
    <div className={cx('iso-alert', tone && `iso-alert--${tone}`, className)} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  )
}
