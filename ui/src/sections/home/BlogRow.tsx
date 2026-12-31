import { ArticleCard } from '@/ui/ArticleCard'
import { Section } from '@/ui/Section'
import { TextLink } from '@/ui/TextLink'
import type { BlockProps } from '../registry'
import s from './home.module.css'

export function BlogRow({ block }: BlockProps<'blog'>) {
  const { category: _, ...lead } = block.lead
  return (
    <Section tone="steel">
      <div className="iso-section__head">
        <h2 className="iso-h2">{block.title}</h2>
        <TextLink href={block.link.href}>{block.link.label}</TextLink>
      </div>
      <div className={s.two}>
        <ArticleCard {...lead} look="ink" className={s.main} />
        <div className={s.rows}>
          {block.items.map(({ category: _, ...item }) => (
            <ArticleCard key={item.href} {...item} look="row" />
          ))}
        </div>
      </div>
    </Section>
  )
}
