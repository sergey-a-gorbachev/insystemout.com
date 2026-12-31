'use client'
import { useState } from 'react'
import { useSite } from '@/i18n/SiteProvider'
import { Photo } from '@/ui/Photo'
import { Section } from '@/ui/Section'
import type { BlockProps } from '../registry'
import s from './product.module.css'

/** Слои вещи: выбранный материал подсвечен на схеме */
export function Layers({ block }: BlockProps<'layers'>) {
  const { t } = useSite()
  const [current, setCurrent] = useState(0)
  const active = block.items[current]!
  return (
    <Section tone="lime">
      <div className={s.mats}>
        <div>
          <h2 className="iso-h2">{block.title}</h2>
          <div className="iso-stack" role="group" aria-label={t.product.layers}>
            {block.items.map((item, i) => (
              <button key={item.name} type="button" className={`${s.layer} iso-option`} aria-pressed={i === current} onClick={() => setCurrent(i)}>
                <span className={s.layer__text}>
                  <span className={`${s.option__name} iso-title`}>
                    {item.name}
                  </span>
                  <span className={s.option__text}>{item.text}</span>
                </span>
                <span className="iso-title iso-nowrap">{item.value}</span>
              </button>
            ))}
          </div>
        </div>
        <div className={s.shot}>
          <Photo key={active.image.src} image={active.image} sizes="(max-width: 860px) 74vw, 520px" />
        </div>
      </div>
    </Section>
  )
}
