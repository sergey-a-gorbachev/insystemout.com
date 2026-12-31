import type { ReactNode } from 'react'
import { SmartLink } from './SmartLink'

export function Crumbs({ label, links, children }: { label: string; links: { label: string; href: string }[]; children: ReactNode }) {
  return (
    <nav className="iso-crumbs iso-muted" aria-label={label}>
      {links.map((link) => (
        <span key={link.href}>
          <SmartLink href={link.href}>{link.label}</SmartLink> /{' '}
        </span>
      ))}
      <span aria-current="page">{children}</span>
    </nav>
  )
}
