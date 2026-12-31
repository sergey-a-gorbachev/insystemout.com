'use client'
import { useState } from 'react'
import { useSite } from '@/i18n/SiteProvider'
import { Photo } from '@/ui/Photo'
import { Section } from '@/ui/Section'
import { vars } from '@/ui/vars'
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
            <button key={item.name} type="button" className={s.pin} aria-pressed={i === current} aria-label={item.name} onClick={() => setCurrent(i)} {...vars({ '--x': item.x, '--y': item.y })}>
              <span />
            </button>
          ))}
        </div>
        <div>
          <h2 className="iso-h2">{block.title}</h2>
          <div className={`${s.parts} iso-stack`} role="group" aria-label={t.product.parts}>
            {block.items.map((item, i) => (
              <button key={item.name} type="button" className="iso-option" aria-pressed={i === current} onClick={() => setCurrent(i)}>
                <span className={`${s.option__name} iso-subtitle`}>
                  {item.name}
                </span>
                <span hidden={i !== current} className={s.option__text}>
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
