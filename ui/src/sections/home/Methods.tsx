'use client'
import { useState } from 'react'
import { useSite } from '@/i18n/SiteProvider'
import { ButtonLink } from '@/ui/Button'
import { Photo } from '@/ui/Photo'
import type { BlockProps } from '../registry'
import s from './home.module.css'

export function Methods({ block }: BlockProps<'methods'>) {
  const { t } = useSite()
  const [open, setOpen] = useState(0)
  return (
    <section aria-label={block.title} className={s.met}>
      {block.items.map((item, i) => (
        <div key={item.href} className={i === open ? s.big : s.small}>
          <Photo image={item.image} sizes="(max-width: 640px) 100vw, 40vw" className="iso-photo" />
          {/* Закрытый метод остаётся в HTML: на него ведёт ссылка для поиска */}
          <div className={s.mt} hidden={i !== open}>
            <div>
              <h2 className="iso-h3">{item.name}</h2>
              <p className="iso-lead">{item.text}</p>
            </div>
            <ButtonLink href={item.href}>{t.home.openMethod}</ButtonLink>
          </div>
          {i !== open && (
            <button className={s.met__open} type="button" onClick={() => setOpen(i)}>
              <span className="iso-title">{item.name}</span>
            </button>
          )}
        </div>
      ))}
    </section>
  )
}
