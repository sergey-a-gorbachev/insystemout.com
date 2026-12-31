'use client'
import { useState } from 'react'
import { useSite } from '@/i18n/SiteProvider'
import { tile } from '@/lib/product'
import { cx } from '@/ui/cx'
import { Photo } from '@/ui/Photo'
import { ProductCard } from '@/ui/ProductCard'
import { Rare, rareNames } from '@/ui/Rare'
import { Section } from '@/ui/Section'
import { TextLink } from '@/ui/TextLink'
import type { BlockProps } from '../registry'
import s from './home.module.css'

const EPIC = 2

export function Rarity({ block }: BlockProps<'rarity'>) {
  const { site, t } = useSite()
  const [current, setCurrent] = useState(Math.min(EPIC, block.levels.length - 1))
  const active = block.levels[current]
  return (
    <Section tone="ink" className={s.rar}>
      <div>
        <h2 className="iso-h2">{block.title}</h2>
        <p className={cx(s.rar__text, 'iso-body-l iso-muted')}>{block.text}</p>
        <div className={cx(s.lv, 'iso-stack')} role="group" aria-label={t.home.level}>
          {block.levels.map(({ level }, i) => (
            <button key={level.code} type="button" className="iso-option iso-label" aria-pressed={i === current} onClick={() => setCurrent(i)}>
              <Rare level={level.code} />
              {rareNames[level.code]}
            </button>
          ))}
        </div>
        <p className={cx(s.rar__text, 'iso-lead')} aria-live="polite">
          {active?.text}
        </p>
        <TextLink lime href={block.link.href}>
          {block.link.label}
        </TextLink>
      </div>
      <div className={s.goods}>
        {active?.products.map((p) => (
          <ProductCard key={p.id} {...tile(p, site, t)}>
            <Photo image={p.images[0]!} sizes="(max-width: 640px) 45vw, 20vw" className="iso-photo" />
          </ProductCard>
        ))}
      </div>
    </Section>
  )
}
