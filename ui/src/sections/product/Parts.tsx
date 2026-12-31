'use client'
import { useState } from 'react'
import { useSite } from '@/i18n/SiteProvider'
import { Photo } from '@/ui/Photo'
import { Section } from '@/ui/Section'
import type { BlockProps } from '../registry'
import s from './product.module.css'

/** Детали: точка на фото и строка списка выбирают одно и то же */
export function Parts({ block }: BlockProps<'parts'>) {
  const { t } = useSite()
  const [current, setCurrent] = useState(0)
  return (
    <Section>
      <div className={s.cons}>
        <div className={s.map}>
          <Photo image={block.image} sizes="(max-width: 860px) 90vw, 42vw" className="iso-photo" />
          {block.items.map((item, i) => (
            <button key={item.name} type="button" className={s.pin} aria-pressed={i === current} aria-label={item.name} onClick={() => setCurrent(i)} style={{ left: `${item.x}%`, top: `${item.y}%` }}>
              <span />
            </button>
          ))}
        </div>
        <div>
          <h2 className="iso-h2">{block.title}</h2>
          <div className="iso-stack" role="group" aria-label={t.product.parts} style={{ marginTop: 'var(--space-8)' }}>
            {block.items.map((item, i) => (
              <button key={item.name} type="button" className="iso-option" aria-pressed={i === current} onClick={() => setCurrent(i)}>
                <span className="iso-subtitle" style={{ display: 'block' }}>
                  {item.name}
                </span>
                <span hidden={i !== current} style={{ display: 'block', marginTop: 'var(--space-1)', maxWidth: '52ch' }}>
                  {item.text}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Section>
  )
}
