import type { ComponentProps } from 'react'
import { cx } from './cx'

/** Переключатель: один выбранный в группе. count — число справа. */
export function Tab({ on, wide, count, className, children, ...props }: ComponentProps<'button'> & { on: boolean; wide?: boolean; count?: number }) {
  return (
    <button type="button" className={cx('iso-tab', wide && 'iso-tab--wide', className)} aria-pressed={on} {...props}>
      {wide ? <span>{children}</span> : children}
      {count !== undefined && (wide ? <span>{count}</span> : <i className="iso-tab__n">{count}</i>)}
    </button>
  )
}
