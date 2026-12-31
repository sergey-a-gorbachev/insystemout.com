'use client'
import { useState } from 'react'
import type { Blog } from '@/api/types'
import { fill } from '@/i18n/format'
import { useSite } from '@/i18n/SiteProvider'
import { ArticleCard } from '@/ui/ArticleCard'
import { Button } from '@/ui/Button'
import { Section } from '@/ui/Section'
import { SmartLink } from '@/ui/SmartLink'
import s from './blog.module.css'

const FIRST = 11
/** Ряды по две и по три карточки через один. Шесть карточек встают двумя рядами по три. */
const span = (i: number, total: number) => (total % 5 === 1 ? 2 : i % 5 < 2 ? 3 : 2)

export function BlogView({ data }: { data: Blog }) {
  const { t } = useSite()
  const [all, setAll] = useState(false)
  const [lead, ...rest] = data.items
  const hiddenFrom = all ? rest.length : FIRST - 1
  const shown = Math.min(rest.length, hiddenFrom)
  return (
    <>
      <Section tone="steel" small>
        <div className="iso-head">
          <h1 className="iso-display">{data.title}</h1>
          <p className="iso-lead" style={{ maxWidth: '34ch' }}>
            {data.lead}
          </p>
        </div>
        <nav className={s.cats} aria-label={t.blog.categories}>
          {data.categories.map((c) => (
            <SmartLink key={c.href} className="iso-tab" href={c.href} aria-current={c.current ? 'page' : undefined}>
              {c.label}
              <i className="iso-tab__n">{c.count}</i>
            </SmartLink>
          ))}
        </nav>
      </Section>
      <div className={s.list}>
        {lead && <ArticleCard {...lead} look="lead" first />}
        <div className="iso-article-grid">
          {rest.map((post, i) => (
            <ArticleCard key={post.href} {...post} span={span(i, shown)} className={i >= hiddenFrom ? s.hidden : undefined} />
          ))}
        </div>
        {rest.length > hiddenFrom && (
          <Button onClick={() => setAll(true)} style={{ display: 'flex', margin: 'var(--space-8) auto 0' }}>
            {fill(t.blog.more, { n: rest.length - hiddenFrom })}
          </Button>
        )}
      </div>
    </>
  )
}
