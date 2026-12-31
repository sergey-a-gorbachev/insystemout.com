import type { ComponentProps } from 'react'
import { cx } from './cx'
import { SmartLink } from './SmartLink'

type Look = { variant?: 'dark' | 'primary'; size?: 'm' | 'l'; wide?: boolean }
const look = ({ variant, size, wide }: Look, className?: string) =>
  cx('iso-btn', variant === 'primary' && 'iso-btn--primary', size === 'm' && 'iso-btn--m', wide && 'iso-btn--wide', className)

/** Кнопка действия: срез двух углов. primary — покупка, только на тёмном фоне. busy — запрос ещё идёт. */
export function Button({ variant, size, wide, busy, className, type = 'button', ...props }: ComponentProps<'button'> & Look & { busy?: boolean }) {
  return <button type={type} className={look({ variant, size, wide }, className)} aria-busy={busy || undefined} {...props} />
}

/** Переход, который выглядит как кнопка */
export function ButtonLink({ variant, size, wide, className, ...props }: ComponentProps<typeof SmartLink> & Look) {
  return <SmartLink className={look({ variant, size, wide }, className)} {...props} />
}
