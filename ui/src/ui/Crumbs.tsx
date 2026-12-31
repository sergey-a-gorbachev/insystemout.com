import { Fragment, type ReactNode } from 'react'
import { cx } from './cx'
import { SmartLink } from './SmartLink'

/** Хлебные крошки. muted — на тёмном первом экране товара. */
export function Crumbs({ label, links, muted, children }: { label: string; links: { label: string; href: string }[]; muted?: boolean; children: ReactNode }) {
  return (
    <nav className={cx(muted ? 'iso-small iso-muted' : 'iso-crumbs')} aria-label={label}>
      {links.map((link) => (
        <Fragment key={link.href}>
          <SmartLink href={link.href}>{link.label}</SmartLink>
          {' / '}
        </Fragment>
      ))}
      <span aria-current="page">{children}</span>
    </nav>
  )
}
