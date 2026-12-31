import type { ComponentProps } from 'react'
import { cx } from './cx'
import { SmartLink } from './SmartLink'

export function TextLink({ lime, className, ...props }: ComponentProps<typeof SmartLink> & { lime?: boolean }) {
  return <SmartLink className={cx('iso-link', lime && 'iso-link--lime', className)} {...props} />
}
/** Второстепенное действие, которое выглядит как ссылка */
export function TextButton({ className, ...props }: ComponentProps<'button'>) {
  return <button type="button" className={cx('iso-link', className)} {...props} />
}
