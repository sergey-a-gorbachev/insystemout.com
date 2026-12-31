'use client'
import { useState } from 'react'
import type { ProductCard } from '@/api/types'
import { useSite } from '@/i18n/SiteProvider'
import { kind, priceText } from '@/lib/product'
import { ButtonLink } from '@/ui/Button'
import { IconButton } from '@/ui/IconButton'
import { cx } from '@/ui/cx'
import { Photo } from '@/ui/Photo'
import { rareNames } from '@/ui/Rare'
import { Tab } from '@/ui/Tab'
import { vars } from '@/ui/vars'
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
    <section ref={root} className={cx('iso-on-dark', s.orbit, l.small && s.small)} aria-label={title} {...vars({ '--height': l.height, '--gap': l.gutter, '--panel': l.panel, '--left': l.left, '--top': l.top, '--card-w': l.cardW, '--card-h': l.cardH, '--photo-w': l.photoW, '--photo-h': l.photoH })}>
      <div className={s.head}>
        <h2 className="iso-h2">{title}</h2>
        <p className={cx(s.head__text, 'iso-muted')}>
          {text}
        </p>
      </div>

      <div className={s.stage} onPointerDown={onPointerDown}>
        <svg aria-hidden="true" className={s.ring}>
          <ellipse cx={l.cx} cy={l.cy} rx={l.rx * 1.34} ry={l.ry * 1.34} stroke="var(--slate)" strokeWidth="2" />
          <ellipse cx={l.cx} cy={l.cy} rx={l.rx * 1.16} ry={l.ry * 1.16} stroke="var(--line-dark)" strokeOpacity=".7" strokeWidth={l.small ? 8 : 14} strokeDasharray="3 13" strokeDashoffset={rotation * l.rx * 0.5} />
          <path d={arc(l, 1, 1)} stroke="var(--steel-line)" strokeWidth="2" />
          <ellipse cx={l.cx} cy={l.cy} rx={l.rx * 0.62} ry={l.ry * 0.62} fill="var(--ink)" stroke="var(--line-dark)" strokeWidth="2" />
        </svg>

        <div className={s.card}>
          <div className={s.card__back} />
          <Photo key={current.id} image={current.images[0]!} sizes="420px" className={cx('iso-photo', s.card__photo, current.status === 'out' && s['card__photo--out'])} />
          <div className={`iso-label ${s.card__cap}`}>
            <span>{rareNames[current.level.code]}</span>
            <span className="iso-muted">
              {selected + 1} / {items.length}
            </span>
          </div>
        </div>

        <svg aria-hidden="true" className={cx(s.ring, s['ring--front'])}>
          <path d={arc(l, 1, 0)} stroke="var(--lime)" strokeWidth="3" />
          <path d={arc(l, 1.07, 0)} stroke="var(--lime)" strokeWidth="12" strokeDasharray="2 22" strokeDashoffset={-rotation * l.rx} />
        </svg>

        {items.map((p, i) => {
          const { left, top, zIndex, size, shade } = nodeAt(l, i, items.length, rotation)
          const on = i === selected
          return (
            <button key={p.id} type="button" className={s.node} aria-label={`${p.name}, ${p.version}`} aria-pressed={on} onClick={(e) => select(i, e.detail)} {...vars({ '--x': left, '--y': top, '--z': zIndex, '--size': size, '--shade': shade })}>
              <span className={s.node__photo}>
                <Photo image={{ ...p.images[0]!, alt: '' }} sizes="128px" className={p.images[0]!.small ? s['photo--small'] : undefined} />
              </span>
              <span className={s.node__shade} />
            </button>
          )
        })}
      </div>

      <div className={s.panel}>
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
          <div className={cx(s.kind, 'iso-muted')}>
            {kind(current)}
          </div>
          <dl className={s.facts}>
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
