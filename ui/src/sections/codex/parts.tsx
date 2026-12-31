import { dictionaries } from '@/i18n'
import { ButtonLink } from '@/ui/Button'
import { cx } from '@/ui/cx'
import { InfoCard } from '@/ui/InfoCard'
import { Section } from '@/ui/Section'
import { SmartLink } from '@/ui/SmartLink'
import type { BlockProps } from '../registry'
import s from './codex.module.css'

export function PageHead({ block, site }: BlockProps<'pageHead'>) {
  return (
    <Section tone="steel" small>
      <nav className="iso-subnav" aria-label={dictionaries[site].codex.nav}>
        {block.nav.map((link) => (
          <SmartLink key={link.href} href={link.href} aria-current={link.current ? 'page' : undefined}>
            {link.label}
          </SmartLink>
        ))}
      </nav>
      <div className="iso-head">
        <h1 className="iso-display">{block.title}</h1>
        {block.text && (
          <p className="iso-lead" style={{ maxWidth: '34ch' }}>
            {block.text}
          </p>
        )}
      </div>
    </Section>
  )
}

export function Facts({ block }: BlockProps<'facts'>) {
  return (
    <Section tone="lime" small className={block.items.some((x) => x.href) ? s.contacts : s.facts} aria-label={block.label}>
      {block.items.map((x) => (
        <InfoCard key={x.name} name={x.name} value={x.value} big={!x.href && x.value.length < 14} href={x.href}>
          {x.text}
        </InfoCard>
      ))}
    </Section>
  )
}

export function Note({ block }: BlockProps<'note'>) {
  return (
    <Section small>
      <div className={cx(s.gate, 'iso-note')}>
        <div>
          <h2 className="iso-title">{block.title}</h2>
          <p style={{ marginTop: 'var(--space-1)' }}>{block.text}</p>
        </div>
        <ButtonLink size="m" href={block.action.href}>
          {block.action.label}
        </ButtonLink>
      </div>
    </Section>
  )
}

export function Ask({ block }: BlockProps<'ask'>) {
  return (
    <Section tone="lime" small className={s.ask}>
      <h2 className="iso-h2">{block.title}</h2>
      <div className={s.cards}>
        {block.items.map((x) => (
          <SmartLink key={x.href} className="iso-info" href={x.href}>
            <span className="iso-subtitle" style={{ display: 'block' }}>
              {x.name}
            </span>
            {x.text}
          </SmartLink>
        ))}
      </div>
    </Section>
  )
}
