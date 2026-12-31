'use client'
import { useState, type CSSProperties } from 'react'
import { useSite } from '@/i18n/SiteProvider'
import { cx } from '@/ui/cx'
import { Photo } from '@/ui/Photo'
import { Section } from '@/ui/Section'
import { SmartLink } from '@/ui/SmartLink'
import { Tab } from '@/ui/Tab'
import type { BlockProps } from '../registry'
import s from './home.module.css'

/** Число колонок зависит от числа категорий: ряд всегда заполнен */
const columns = (n: number) => ({ '--n': Math.max(5, n), '--k': n > 5 ? 4 : 5, '--m': n > 5 ? 3 : n < 4 ? 2 : 4 }) as CSSProperties

export function Categories({ block }: BlockProps<'categories'>) {
  const { t } = useSite()
  const [current, setCurrent] = useState(0)
  return (
    <Section>
      <div className="iso-section__head">
        <h2 className="iso-h2">{block.title}</h2>
        <div className={s.tabs} role="group" aria-label={t.home.audience}>
          {block.groups.map((group, i) => (
            <Tab key={group.label} on={i === current} onClick={() => setCurrent(i)}>
              {group.label}
            </Tab>
          ))}
        </div>
      </div>
      {block.groups.map((group, i) => (
        <div key={group.label} className={s.cats} style={columns(group.items.length)} hidden={i !== current}>
          {group.items.map((item) => (
            <SmartLink key={item.href} className={cx(s.cat, !item.image && s['cat--all'], 'iso-notch')} href={item.href}>
              {item.image ? (
                <Photo image={item.image} sizes="(max-width: 1000px) 45vw, 20vw" className="iso-photo" />
              ) : (
                <svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="var(--ink)" strokeWidth="4">
                  <path d="M50 10L86 30V70L50 90L14 70V30ZM32 50H68M54 36L68 50L54 64" />
                </svg>
              )}
              <span className={cx(s.cat__name, 'iso-label')}>{item.label}</span>
            </SmartLink>
          ))}
        </div>
      ))}
    </Section>
  )
}
