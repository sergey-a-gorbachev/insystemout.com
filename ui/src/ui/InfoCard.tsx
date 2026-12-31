import type { ReactNode } from 'react'
import { cx } from './cx'
import { SmartLink } from './SmartLink'

/** Карточка факта. Ссылка, если есть href. big — крупное число, иначе подзаголовок. */
export function InfoCard({ name, value, big, href, children }: { name?: string; value: string; big?: boolean; href?: string; children?: ReactNode }) {
  const body = (
    <>
      {name}
      <span className={cx('iso-info__key', big ? 'iso-number' : 'iso-subtitle')}>{value}</span>
      {children && <span className="iso-small">{children}</span>}
    </>
  )
  return href ? (
    <SmartLink className="iso-info" href={href}>
      {body}
    </SmartLink>
  ) : (
    <div className="iso-info">{body}</div>
  )
}
