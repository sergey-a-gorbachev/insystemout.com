import type { ReactNode } from 'react'
import { ButtonLink } from '@/ui/Button'
import { Section } from '@/ui/Section'
import { SmartLink } from '@/ui/SmartLink'
import s from './codex.module.css'

type NavLink = { label: string; href: string; current: boolean }

/** Заголовок справки: разделы, название и что-то справа — вводный текст или поиск */
export function CodexHead({ title, nav, label, children }: { title: string; nav: NavLink[]; label: string; children?: ReactNode }) {
  return (
    <Section tone="steel" small>
      <nav className="iso-subnav" aria-label={label}>
        {nav.map((link) => (
          <SmartLink key={link.href} href={link.href} aria-current={link.current ? 'page' : undefined}>
            {link.label}
          </SmartLink>
        ))}
      </nav>
      <div className="iso-head">
        <h1 className="iso-display">{title}</h1>
        {children}
      </div>
    </Section>
  )
}

export function NoteBody({ title, text, action }: { title: string; text: string; action: { label: string; href: string } }) {
  return (
    <>
      <div>
        <h2 className="iso-title">{title}</h2>
        <p className={s.note__text}>{text}</p>
      </div>
      <ButtonLink size="m" href={action.href}>
        {action.label}
      </ButtonLink>
    </>
  )
}
