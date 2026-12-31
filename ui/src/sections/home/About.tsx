import { Section } from '@/ui/Section'
import { TextLink } from '@/ui/TextLink'
import type { BlockProps } from '../registry'
import s from './home.module.css'

export function About({ block }: BlockProps<'about'>) {
  return (
    <Section tone="lime">
      <h2 className="iso-h1" style={{ maxWidth: '14ch' }}>
        {block.title}
      </h2>
      <div className={s.about}>
        {block.items.map((item) => (
          <div key={item.title}>
            <h3 className="iso-title">{item.title}</h3>
            <p>
              {item.text} {item.link && <TextLink href={item.link.href}>{item.link.label}</TextLink>}
            </p>
          </div>
        ))}
      </div>
    </Section>
  )
}
