import type { ReactNode } from 'react'
import { cx } from './cx'
import { SmartLink } from './SmartLink'

type Props = { name?: string; value?: string; big?: boolean; href?: string; links?: { label: string; href: string }[]; children?: ReactNode }

/** Карточка факта. Ссылка, если есть href; links — несколько ссылок. big — крупное число и мелкая подпись. */
export function InfoCard({ name, value, big, href, links, children }: Props) {
  const body = (
    <>
      {name}
      {value && <span className={cx('iso-info__key', big ? 'iso-number' : 'iso-subtitle')}>{value}</span>}
      {links && (
        <span className="iso-info__links">
          {links.map((link) => (
            <SmartLink key={link.href} className="iso-info__key iso-subtitle" href={link.href}>
              {link.label}
            </SmartLink>
          ))}
        </span>
      )}
      {big && children ? (
        <span className="iso-info__note iso-small">
          {children}
        </span>
      ) : (
        children
      )}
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
