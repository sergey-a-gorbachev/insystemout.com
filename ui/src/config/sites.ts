/** Версии сайта. Новая версия добавляется строкой здесь, словарём в i18n и данными в API. */
export const sites = {
  ru: { prefix: '', lang: 'ru', locale: 'ru-RU', ogLocale: 'ru_RU', label: 'RU' },
  en: { prefix: '/en', lang: 'en', locale: 'en-US', ogLocale: 'en_US', label: 'EN' },
} as const

export type SiteCode = keyof typeof sites
export const siteCodes = Object.keys(sites) as SiteCode[]
/** На эту версию ведёт hreflang="x-default" */
export const defaultSite: SiteCode = 'en'
export const isSite = (value: string): value is SiteCode => value in sites

/** Адрес внутри версии: path('en', '/cart/') → /en/cart/ */
export const path = (site: SiteCode, to: string) => sites[site].prefix + to
export const siteUrl = (process.env.SITE_URL ?? 'https://insystemout.com').replace(/\/$/, '')
