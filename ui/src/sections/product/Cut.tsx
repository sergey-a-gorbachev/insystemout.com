'use client'
import { useState } from 'react'
import { useSite } from '@/i18n/SiteProvider'
import { cx } from '@/ui/cx'
import { Photo } from '@/ui/Photo'
import { Section } from '@/ui/Section'
import { Tab } from '@/ui/Tab'
import type { BlockProps } from '../registry'
import s from './product.module.css'

/** Крой: переключение двух положений на одном фото и детали рядом */
export function Cut({ block }: BlockProps<'cut'>) {
  const { t } = useSite()
  const [current, setCurrent] = useState(0)
  return (
    <Section>
      <div className={s.cut}>
        <div className={s.slit}>
          {block.states.map((state, i) => (
            <Photo key={state.label} image={i === current ? state.image : { ...state.image, alt: '' }} sizes="(max-width: 860px) 90vw, 40vw" className={cx(s.slit__photo, i === current && s['slit__photo--on'])} />
          ))}
        </div>
        <div className={s.cut__text}>
          <div className={s.cut__head}>
            <h2 className="iso-h2">{block.title}</h2>
            <p className={cx(s.cut__lead, 'iso-body-l')}>
              {block.text}
            </p>
            <div className={s.cut__tabs} role="group" aria-label={t.product.details}>
              {block.states.map((state, i) => (
                <Tab key={state.label} on={i === current} onClick={() => setCurrent(i)}>
                  {state.label}
                </Tab>
              ))}
            </div>
          </div>
          <div className={s.det}>
            {block.details.map((d, i) => (
              <div key={d.title} className={i ? undefined : s.wide}>
                <Photo image={d.image} sizes="(max-width: 600px) 45vw, 18vw" className="iso-notch" />
                <h3 className="iso-subtitle">{d.title}</h3>
                <p>{d.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className={`${s.fit} iso-body-l`}>
        {block.notes.map((note) => (
          <p key={note}>{note}</p>
        ))}
      </div>
    </Section>
  )
}
