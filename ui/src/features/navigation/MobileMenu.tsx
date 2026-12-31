'use client'
import { useEffect, useRef, useState } from 'react'
import type { Link } from '@/api/types'
import { useSite } from '@/i18n/SiteProvider'
import { Icon } from '@/ui/Icon'
import { SmartLink } from '@/ui/SmartLink'
import { TextLink } from '@/ui/TextLink'
import { LanguageLinks } from './Language'

export function MobileMenu({ links, more }: { links: Link[]; more: Link[] }) {
  const { t, path } = useSite()
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const close = () => setOpen(false)
  return (
    <div className="iso-header__burger">
      <button ref={button} type="button" className="iso-burger" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? t.header.close : t.header.open} onClick={() => setOpen(!open)}>
        <Icon name={open ? 'close' : 'menu'} />
      </button>
      <nav id="mobile-menu" className="iso-menu" aria-label={t.header.menu} hidden={!open}>
        {[{ label: t.header.home, href: path('/') }, ...links].map((link) => (
          <SmartLink key={link.href} className="iso-menu__link iso-title" href={link.href} onClick={close}>
            {link.label}
            <Icon name="arrow" />
          </SmartLink>
        ))}
        <LanguageLinks />
        <div className="iso-menu__small">
          {more.map((link) => (
            <TextLink key={link.href} href={link.href} onClick={close}>
              {link.label}
            </TextLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
