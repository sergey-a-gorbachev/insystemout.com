import type { Product } from '@/api/types'
import type { SiteCode } from '@/config/sites'
import { Buy } from '@/features/product/Buy'
import { VariantList } from '@/features/product/VariantList'
import { dictionaries } from '@/i18n'
import { Crumbs } from '@/ui/Crumbs'
import { cx } from '@/ui/cx'
import { Gallery } from '@/ui/Gallery'
import { Icon } from '@/ui/Icon'
import { Photo } from '@/ui/Photo'
import s from './product.module.css'

function NoteLine({ small, children }: { small?: boolean; children: string }) {
  return (
    <span className={cx(s.note, 'iso-muted', small && 'iso-small')}>
      <Icon name="lock" size={20} />
      {children}
    </span>
  )
}

/** Первый экран товара. stage — вещь на сцене, gallery — обычная галерея. Какой показать, решают данные. */
export function ProductHero({ product, site }: { product: Product; site: SiteCode }) {
  const t = dictionaries[site]
  const { current, stage, variants } = product
  const info = (
    <>
      <Crumbs label={t.crumbs} links={product.crumbs} muted>
        {product.name}
      </Crumbs>
      <h1 className="iso-display">{product.name}</h1>
      <p className="iso-body-l iso-muted" style={{ maxWidth: stage ? '46ch' : '48ch' }}>
        {product.lead}
      </p>
      {stage && (
        <div className={s.traits}>
          <span className={s.swatch}>
            <Photo image={stage.swatch} sizes="44px" />
            {current.version}
          </span>
          {product.note && <NoteLine>{product.note}</NoteLine>}
        </div>
      )}
      {variants.length > 1 && <VariantList variants={variants} current={current.id} site={site} t={t} />}
      <Buy key={current.id} variant={current} sizeChart={product.sizeChart} />
      {!stage && product.note && <NoteLine small>{product.note}</NoteLine>}
    </>
  )
  if (stage)
    return (
      <div className={s.stagebox}>
        <Photo image={stage.background} sizes="100vw" className={s.stagebox__bg} backdrop />
        <div className={cx(s.hero, s['hero--stage'])}>
          <div className={cx(s.slab, 'iso-on-dark')}>{info}</div>
          <div className={s.stage}>
            <div className={s.frame}>
              <svg aria-hidden="true" viewBox="0 0 1000 1120" preserveAspectRatio="none">
                <path d="M150 860L230 1120M850 860L770 1120M230 1120L420 860L500 1120L580 860L770 1120" stroke="var(--ink)" strokeWidth="16" fill="none" />
                <path d="M60 20H900L970 90V880H130L60 810Z" fill="var(--ink)" />
                <path d="M84 44H890L946 100V856H140L84 800Z" fill="var(--lime)" />
                <path d="M84 700L84 800L140 856H300ZM946 260V100L890 44H730Z" fill="var(--lime-press)" />
                <path d="M60 20H300M730 880H970" stroke="var(--paper)" strokeWidth="6" />
                <path d="M200 0v26M500 0v26M800 0v26" stroke="var(--ink)" strokeWidth="10" />
              </svg>
              <Photo image={stage.figure} sizes="(max-width: 860px) 58vw, 460px" first />
            </div>
          </div>
        </div>
      </div>
    )
  return (
    <div className={cx(s.hero, s['hero--gallery'])}>
      <div className={s.side}>
        <Gallery images={current.images} labels={t.gallery} />
      </div>
      <div className={cx(s.info, 'iso-on-dark')}>{info}</div>
    </div>
  )
}
