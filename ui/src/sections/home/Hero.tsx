import { dictionaries } from '@/i18n'
import { tile } from '@/lib/product'
import { ButtonLink } from '@/ui/Button'
import { cx } from '@/ui/cx'
import { Photo } from '@/ui/Photo'
import { SmartLink } from '@/ui/SmartLink'
import type { BlockProps } from '../registry'
import s from './home.module.css'

export function Hero({ block, site }: BlockProps<'hero'>) {
  const t = dictionaries[site]
  return (
    <section className={s.hero}>
      <Photo image={block.background} sizes="100vw" className={s.hero__bg} backdrop />
      <div className={s.scr}>
        {block.products.map((p, i) => {
          const { href, name, text } = tile(p, site, t)
          return (
            <SmartLink key={p.id} href={href}>
              <div className="iso-caption">
                <span>{name}</span>
                <span>{text}</span>
              </div>
              <Photo image={p.images[0]!} sizes="(max-width: 640px) 45vw, (max-width: 1180px) 31vw, 24vw" className="iso-photo" first={i === 1} />
            </SmartLink>
          )
        })}
      </div>
      <div className={s.hero__row}>
        <div className={cx(s.slab, 'iso-notch')}>
          <h1 className="iso-h1">{block.title}</h1>
          <div className={s.slab__row}>
            <p className="iso-body-l">{block.text}</p>
            <ButtonLink href={block.action.href}>{block.action.label}</ButtonLink>
          </div>
        </div>
        <div className={s.street}>
          {block.links.map((link) => (
            <ButtonLink key={link.href} size="m" href={link.href}>
              {link.label}
            </ButtonLink>
          ))}
        </div>
      </div>
    </section>
  )
}
