'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useOptimistic, useRef, useState, useTransition, type CSSProperties } from 'react'
import type { Catalog } from '@/api/types'
import { fill, plural } from '@/i18n/format'
import { useSite } from '@/i18n/SiteProvider'
import { Button, ButtonLink } from '@/ui/Button'
import { Chip, Tag } from '@/ui/Chip'
import { Crumbs } from '@/ui/Crumbs'
import { cx } from '@/ui/cx'
import { Icon } from '@/ui/Icon'
import { Photo } from '@/ui/Photo'
import { Rare } from '@/ui/Rare'
import { SmartLink } from '@/ui/SmartLink'
import { Tab } from '@/ui/Tab'
import { TextButton, TextLink } from '@/ui/TextLink'
import s from './catalog.module.css'
import { focusKey, memory } from './memory'
import { countSelected, NONE, toggle, toHref, type Filters } from './filters'
import { Tile } from './Tile'

const STEP = 12

export function CatalogView({ data, filters }: { data: Catalog; filters: Filters }) {
  const { site, t, path } = useSite()
  const c = t.catalog
  const router = useRouter()
  const [pending, start] = useTransition()
  // Выбор отмечается сразу, список приходит с сервера следом
  const [view, setView] = useOptimistic(filters)
  const [open, setPanel] = useState(() => memory.panel === data.href)
  const setOpen = (next: boolean) => {
    memory.panel = next ? data.href : ''
    setPanel(next)
  }
  const side = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!memory.focus) return
    side.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(memory.focus)}"]`)?.focus({ preventScroll: true })
    memory.focus = ''
  }, [])
  const [limit, setLimit] = useState(STEP)
  const currentGroup = data.categories.findIndex((g) => g.items.some((x) => x.current))
  const [group, setGroup] = useState(Math.max(0, currentGroup))

  const apply = (next: Filters) =>
    start(() => {
      setView(next)
      setLimit(STEP)
      router.push(toHref(data.href, next), { scroll: false })
    })

  const picked = data.facets.flatMap((f) => f.values.filter((v) => view.selected[f.key].includes(v.value)).map((v) => ({ key: f.key, ...v })))
  const chosen = countSelected(view)
  const count = plural(site, data.total, c.items)
  const rest = data.total - limit
  const n = data.categories[group]?.items.length ?? 0

  return (
    <div className="iso-section iso-section--page">
      <Crumbs label={t.crumbs} links={data.crumbs}>
        {data.title}
      </Crumbs>
      <h1 className="iso-h1" style={{ margin: 'var(--space-4) 0 var(--space-6)' }}>
        {data.title}
      </h1>
      {data.lead && (
        <p className="iso-lead" style={{ marginBottom: 'var(--space-6)', maxWidth: '48ch' }}>
          {data.lead}
        </p>
      )}

      <div className={s.nav}>
        <div className={s.who} role="group" aria-label={c.audience}>
          {data.categories.map((g, i) => (
            <Tab key={g.label} on={i === group} onClick={() => setGroup(i)}>
              {g.label}
            </Tab>
          ))}
        </div>
        {data.categories.map((g, i) => (
          <nav key={g.label} className={s.cats} aria-label={`${c.categories}: ${g.label}`} hidden={i !== group} style={{ '--n': Math.max(5, n), '--m': n > 5 ? 4 : 5 } as CSSProperties}>
            {g.items.map((x) => (
              <SmartLink key={x.href} className="iso-option iso-option--photo" href={x.href} aria-current={x.current ? 'page' : undefined}>
                <Photo image={x.image} sizes="64px" />
                <span className="iso-label">{x.label}</span>
              </SmartLink>
            ))}
          </nav>
        ))}
      </div>

      <div className={s.shop}>
        <div className={s.tools}>
          <div className={s.bar}>
            <Button size="m" className={s.fbtn} aria-expanded={open} aria-controls="filters" onClick={() => setOpen(!open)}>
              <Icon name="filter" />
              {c.filters}
              {chosen > 0 && `, ${chosen}`}
            </Button>
            <span className={s.cnt} role="status">
              {pending ? c.loading : count}
            </span>
            <label>
              <span className="iso-hidden">{c.sort}</span>
              <select className="iso-select" value={view.sort} onChange={(e) => apply({ ...view, sort: e.target.value })}>
                <option value="">{c.sortDefault}</option>
                <option value="price-asc">{c.sortUp}</option>
                <option value="price-desc">{c.sortDown}</option>
              </select>
            </label>
          </div>
          {picked.length > 0 && (
            <div className={s.picked}>
              {picked.map((x) => (
                <Tag key={`${x.key}-${x.value}`} label={fill(c.remove, { x: x.label })} onClick={() => apply(toggle(view, x.key, x.value))}>
                  {x.label}
                </Tag>
              ))}
              <TextButton onClick={() => apply({ ...NONE, sort: view.sort })}>{c.clear}</TextButton>
            </div>
          )}
        </div>

        <div id="filters" ref={side} className={cx(s.side, open && s.open)} role="group" aria-label={c.filters}>
          {data.facets.map((facet) => (
            <details key={facet.title} className="iso-acc" open>
              <summary className={s.facet}>
                <h2 className="iso-label">{facet.title}</h2>
                <Icon name="down" size={18} />
              </summary>
              <div className={s.opts}>
                {facet.values.map((v) => {
                  const on = view.selected[facet.key].includes(v.value)
                  return (
                    <Chip
                      key={v.value}
                      data-key={focusKey(facet.key, v.value)}
                      on={on}
                      disabled={!on && !v.count}
                      onClick={() => {
                        memory.focus = focusKey(facet.key, v.value)
                        apply(toggle(view, facet.key, v.value))
                      }}
                    >
                      {v.level && <Rare level={v.level} />}
                      {v.label}
                    </Chip>
                  )
                })}
              </div>
            </details>
          ))}
          <TextLink href={path('/sizes/')} style={{ display: 'inline-block', marginTop: 'var(--space-4)' }}>
            {c.sizes}
          </TextLink>
          <Button size="m" className={s.done} onClick={() => setOpen(false)}>
            {data.total ? fill(c.show, { x: count }) : c.nothing}
          </Button>
        </div>

        <div aria-busy={pending} style={{ opacity: pending ? 0.55 : 1 }}>
          <div className={s.grid}>
            {data.items.slice(0, limit).map((p, i) => (
              <Tile key={p.id} product={p} first={i < 2} />
            ))}
          </div>
          {/* Остальные вещи есть в HTML ссылками: их находит поиск, хотя карточки ещё не показаны */}
          {rest > 0 && (
            <ul hidden>
              {data.items.slice(limit).map((p) => (
                <li key={p.id}>
                  <a href={p.href}>
                    {p.name}, {p.version}
                  </a>
                </li>
              ))}
            </ul>
          )}
          {!data.total && (
            <div style={{ padding: 'var(--space-10) 0 var(--space-6)' }}>
              <p className="iso-title" style={{ marginBottom: 'var(--space-4)' }}>
                {data.empty.text}
              </p>
              <ButtonLink size="m" href={data.empty.action.href}>
                {data.empty.action.label}
              </ButtonLink>
            </div>
          )}
          {rest > 0 && (
            <div className={s.more}>
              <Button onClick={() => setLimit(limit + STEP)}>{fill(c.more, { n: Math.min(rest, STEP) })}</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
