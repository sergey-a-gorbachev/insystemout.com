import type { ProductCard, Variant } from '@/api/types'
import type { SiteCode } from '@/config/sites'
import { formatMoney } from '@/i18n/format'
import type { Dictionary } from '@/i18n'

/** Переводит товар из API в свойства карточки: одно место, где решаем, что писать вместо цены */
export const priceText = (p: Pick<ProductCard, 'price'>, site: SiteCode, t: Dictionary) => (p.price ? formatMoney(site, p.price) : t.outOfStock)

export const tile = (p: ProductCard, site: SiteCode, t: Dictionary) => ({
  href: p.href,
  name: p.name,
  text: p.version,
  price: priceText(p, site, t),
  out: p.status === 'out',
})

export const canBuy = (v: Variant) => v.status !== 'out'

/** «Пальто, чёрный»: цвет внутри фразы с маленькой буквы, сокращения вроде DP EDF не трогаем */
export const kind = ({ type, version }: Pick<ProductCard, 'type' | 'version'>) => `${type}, ${/^.\p{Ll}/u.test(version) ? version[0]!.toLowerCase() + version.slice(1) : version}`
