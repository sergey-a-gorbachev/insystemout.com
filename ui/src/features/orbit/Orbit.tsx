'use client'
import { useState } from 'react'
import type { ProductCard } from '@/api/types'
import { useSite } from '@/i18n/SiteProvider'
import { priceText } from '@/lib/product'
import { ButtonLink } from '@/ui/Button'
import { IconButton } from '@/ui/IconButton'
import { Photo } from '@/ui/Photo'
import { rareNames } from '@/ui/Rare'
import { Tab } from '@/ui/Tab'
import { arc, nodeAt } from './geometry'
import s from './orbit.module.css'
import { useOrbit } from './useOrbit'

type Props = { title: string; text: string; filters: { label: string; method?: string }[]; products: ProductCard[] }

/** Орбита модулей: кольцо вещей, которое крутят мышью, пальцем, кнопками или с клавиатуры */
export function Orbit({ title, text, filters, products }: Props) {
  const { site, t } = useSite()
  const [filter, setFilter] = useState(0)
  const method = filters[filter]?.method
  const items = products.filter((p) => !method || p.method === method)
  const { root, layout: l, rotation, selected, onPointerDown, step, select, restart } = useOrbit(items.length)
  const current = items[selected] ?? items[0]!

  return (
    <section ref={root} className={`iso-on-dark ${s.orbit}`} aria-label={title} style={{ minHeight: l.small ? 0 : l.height }}>
      <div className={s.head} style={{ padding: l.small ? `48px ${l.gutter}px 8px` : `72px 0 0 ${l.gutter}px`, maxWidth: l.small ? undefined : l.panel }}>
        <h2 className="iso-h2">{title}</h2>
        <p className="iso-muted" style={{ marginTop: 'var(--space-4)' }}>
          {text}
        </p>
      </div>

      <div className={s.stage} onPointerDown={onPointerDown} style={{ position: l.small ? 'relative' : 'absolute', height: l.small ? l.height : undefined }}>
        <svg aria-hidden="true" className={s.ring} style={{ zIndex: 1 }}>
          <ellipse cx={l.cx} cy={l.cy} rx={l.rx * 1.34} ry={l.ry * 1.34} stroke="var(--slate)" strokeWidth="2" />
          <ellipse cx={l.cx} cy={l.cy} rx={l.rx * 1.16} ry={l.ry * 1.16} stroke="var(--line-dark)" strokeOpacity=".7" strokeWidth={l.small ? 8 : 14} strokeDasharray="3 13" strokeDashoffset={rotation * l.rx * 0.5} />
          <path d={arc(l, 1, 1)} stroke="var(--steel-line)" strokeWidth="2" />
          <ellipse cx={l.cx} cy={l.cy} rx={l.rx * 0.62} ry={l.ry * 0.62} fill="var(--ink)" stroke="var(--line-dark)" strokeWidth="2" />
        </svg>

        <div className={s.card} style={{ left: l.left, top: l.top, width: l.cardW, height: l.cardH }}>
          <div className={s.card__back} />
          <Photo key={current.id} image={current.images[0]!} sizes="420px" className={`iso-photo ${s.card__photo}`} style={{ width: l.photoW, height: l.photoH, filter: current.status === 'out' ? 'grayscale(1) opacity(.6)' : undefined }} />
          <div className={`iso-label ${s.card__cap}`}>
            <span>{rareNames[current.level.code]}</span>
            <span className="iso-muted">
              {selected + 1} / {items.length}
            </span>
          </div>
        </div>

        <svg aria-hidden="true" className={s.ring} style={{ zIndex: 60 }}>
          <path d={arc(l, 1, 0)} stroke="var(--lime)" strokeWidth="3" />
          <path d={arc(l, 1.07, 0)} stroke="var(--lime)" strokeWidth="12" strokeDasharray="2 22" strokeDashoffset={-rotation * l.rx} />
        </svg>

        {items.map((p, i) => {
          const { size, shade, ...place } = nodeAt(l, i, items.length, rotation)
          const on = i === selected
          return (
            <button key={p.id} type="button" className={s.node} aria-label={`${p.name}, ${p.version}`} aria-pressed={on} onClick={(e) => select(i, e.detail)} style={{ ...place, width: size, height: size }}>
              <span className={s.node__photo} style={{ inset: on ? 5 : 2 }}>
                <Photo image={{ ...p.images[0]!, alt: '' }} sizes="128px" style={{ top: p.images[0]!.small ? '-14%' : 0 }} />
              </span>
              <span className={s.node__shade} style={{ opacity: shade }} />
            </button>
          )
        })}
      </div>

      <div className={s.panel} style={{ position: l.small ? 'relative' : 'absolute', width: l.small ? '100%' : l.panel, padding: l.small ? `8px ${l.gutter}px 48px` : `0 0 56px ${l.gutter}px` }}>
        <div className={s.filters} role="group" aria-label={t.home.method}>
          {filters.map((f, i) => (
            <Tab
              key={f.label}
              on={i === filter}
              onClick={() => {
                setFilter(i)
                restart()
              }}
            >
              {f.label}
            </Tab>
          ))}
        </div>
        <div aria-live="polite">
          <div className="iso-h3">{current.name}</div>
          <div className="iso-muted" style={{ marginTop: 'var(--space-2)' }}>
            {current.type}, {current.version}
          </div>
          <dl style={{ marginTop: 'var(--space-4)' }}>
            <div className="iso-spec">
              <dt>{t.home.method}</dt>
              <dd>{current.method}</dd>
            </div>
            <div className="iso-spec">
              <dt>{t.home.price}</dt>
              <dd>{priceText(current, site, t)}</dd>
            </div>
          </dl>
        </div>
        <div className={s.actions}>
          <IconButton slate icon="left" label={t.home.prev} onClick={() => step(-1)} />
          <IconButton slate icon="right" label={t.home.next} onClick={() => step(1)} />
          <ButtonLink variant="primary" href={current.href}>
            {t.home.open}
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}
