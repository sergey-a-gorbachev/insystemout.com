'use client'
import { useState } from 'react'
import { useSite } from '@/i18n/SiteProvider'
import { useHashTopic } from '@/lib/useHashTopic'
import { ButtonLink } from '@/ui/Button'
import { cx } from '@/ui/cx'
import { Item } from '@/ui/List'
import { Bar } from '@/ui/Scale'
import { Tab } from '@/ui/Tab'
import type { BlockProps } from '../registry'
import s from './codex.module.css'

/** Справка по темам. Все темы есть в HTML, видна выбранная. */
export function Topics({ block }: BlockProps<'topics'>) {
  const { t } = useSite()
  const [current, setCurrent] = useState(0)
  useHashTopic(block.topics.map((x) => x.code), setCurrent)
  return (
    <div className="iso-split">
      <div className="iso-split__side" role="group" aria-label={t.codex.topics}>
        {block.topics.map((topic, i) => (
          <Tab key={topic.code} wide on={i === current} onClick={() => setCurrent(i)}>
            {topic.title}
          </Tab>
        ))}
      </div>
      <div>
        {block.topics.map((topic, i) => (
          <article key={topic.code} hidden={i !== current}>
            <h2 className="iso-h2">{topic.title}</h2>
            <p className="iso-lead" style={{ marginTop: 'var(--space-5)', maxWidth: '44ch' }}>
              {topic.lead}
            </p>
            {topic.rows.map((row) => (
              <section key={row.title} className="iso-row">
                <h3 className="iso-title">{row.title}</h3>
                <div className={cx(s.rows, block.dense && s.dense, 'iso-body-l')}>
                  {row.text && <p className={s.before}>{row.text}</p>}
                  {row.items.map((item, n) => (
                    <Item key={n} marker={item.marker} number={n + 1}>
                      {item.text}
                    </Item>
                  ))}
                  {row.scale.map((x) => (
                    <div key={x.name} className={s.bar}>
                      <div className={s.range}>
                        <span>{x.name}</span>
                        <b className="iso-label iso-nowrap">{x.value}</b>
                      </div>
                      <Bar from={x.from} to={x.to} />
                    </div>
                  ))}
                  {row.note && <p className={s.after}>{row.note}</p>}
                </div>
              </section>
            ))}
            <ButtonLink href={topic.action.href} style={{ marginTop: 'var(--space-8)' }}>
              {topic.action.label}
            </ButtonLink>
          </article>
        ))}
      </div>
    </div>
  )
}
