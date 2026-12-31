import type { Metadata } from 'next'
import type { Alternates, Meta } from '@/api/types'
import { defaultSite, path, siteCodes, sites, siteUrl, type SiteCode } from '@/config/sites'

export const absolute = (href: string) => new URL(href, `${siteUrl}/`).toString()

/** hreflang только для версий, где страница есть. x-default ведёт на версию по умолчанию. */
export function languages(alternates: Alternates) {
  const list: Record<string, string> = {}
  for (const code of siteCodes) {
    const href = alternates[code]
    if (href) list[sites[code].lang] = absolute(href)
  }
  const fallback = alternates[defaultSite]
  if (fallback) list['x-default'] = absolute(fallback)
  return list
}

/** Метаданные страницы из данных API */
export function buildMetadata(site: SiteCode, { meta, href, alternates }: { meta: Meta; href: string; alternates: Alternates }): Metadata {
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: absolute(href), languages: languages(alternates) },
    robots: meta.index ? undefined : { index: false, follow: true },
    openGraph: { type: 'website', siteName: 'InSystemOut', locale: sites[site].ogLocale, title: meta.title, description: meta.description, url: absolute(href), images: meta.image ? [absolute(meta.image)] : undefined },
    twitter: { card: 'summary_large_image' },
  }
}

/** Корзина, оформление, кабинет: одинаковы во всех версиях и закрыты от поиска */
export function serviceMetadata(site: SiteCode, title: string, to: string): Metadata {
  return {
    title: `${title} — InSystemOut`,
    robots: { index: false, follow: true },
    alternates: { canonical: absolute(path(site, to)), languages: languages(Object.fromEntries(siteCodes.map((code) => [code, path(code, to)]))) },
  }
}
