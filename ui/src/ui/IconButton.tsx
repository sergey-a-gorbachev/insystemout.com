import type { ComponentProps } from 'react'
import { cx } from './cx'
import { Icon, type IconName } from './Icon'

/** Кнопка только со значком. label обязателен: его читает экранный диктор. */
export function IconButton({ icon, label, slate, className, ...props }: ComponentProps<'button'> & { icon: IconName; label: string; slate?: boolean }) {
  return (
    <button type="button" className={cx('iso-icon-btn', slate && 'iso-icon-btn--slate', className)} aria-label={label} {...props}>
      <Icon name={icon} />
    </button>
  )
}
