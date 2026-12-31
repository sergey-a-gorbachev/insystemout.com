import type { CSSProperties, ReactNode } from 'react'
import { cx } from './cx'

/** Сообщение. Ошибку диктор читает сразу, остальное — когда освободится. */
export function Alert({ tone, children, style }: { tone?: 'ok' | 'error'; children: ReactNode; style?: CSSProperties }) {
  return (
    <div className={cx('iso-alert', tone && `iso-alert--${tone}`)} role={tone === 'error' ? 'alert' : 'status'} style={style}>
      {children}
    </div>
  )
}
