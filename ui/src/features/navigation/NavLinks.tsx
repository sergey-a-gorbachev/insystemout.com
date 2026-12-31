'use client'
import type { Link } from '@/api/types'
import { SmartLink } from '@/ui/SmartLink'
import { useVisiblePath } from './pathname'

/** Главное меню с отметкой открытого раздела */
export function NavLinks({ links }: { links: Link[] }) {
  const path = useVisiblePath()
  return links.map((link) => (
    <SmartLink key={link.href} href={link.href} aria-current={path.startsWith(link.href) ? 'page' : undefined}>
      {link.label}
    </SmartLink>
  ))
}
