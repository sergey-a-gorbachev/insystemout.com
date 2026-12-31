import type { Article, Catalog, Link, Product, Site } from '@/api/types'
import { path, sites, type SiteCode } from '@/config/sites'
import { absolute } from './metadata'

type Data = Record<string, unknown>
const context = { '@context': 'https://schema.org' }

export function JsonLd({ data }: { data: Data | Data[] }) {
  // «<» экранируем, чтобы текст из API не закрыл тег script
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replaceAll('<', '\\u003c') }} />
}

const organization = (site: Site): Data => ({ '@type': 'Organization', '@id': absolute('/#organization'), name: site.brand.name, description: site.brand.description, url: absolute('/'), sameAs: site.brand.sameAs })

export const homeLd = (site: Site): Data[] => [
  { ...context, ...organization(site) },
  { ...context, '@type': 'WebSite', name: site.brand.name, url: absolute(path(site.code, '/')), inLanguage: sites[site.code].lang, publisher: { '@id': absolute('/#organization') } },
]

export const crumbsLd = (links: Link[], current: Link): Data => ({
  ...context,
  '@type': 'BreadcrumbList',
  itemListElement: [...links, current].map((link, i) => ({ '@type': 'ListItem', position: i + 1, name: link.label, item: absolute(link.href) })),
})

const availability = { in_stock: 'InStock', preorder: 'PreOrder', made_to_order: 'MadeToOrder', out: 'OutOfStock' } as const

/** Цена и наличие берутся из тех же данных, что и видимая страница */
export function productLd(product: Product): Data {
  const v = product.current
  return {
    ...context,
    '@type': 'Product',
    name: `${product.name} ${v.version}`,
    description: product.lead,
    sku: v.id,
    category: v.type,
    color: v.version,
    size: v.sizes.filter((x) => x.available && x.label !== 'ONE').map((x) => x.label),
    image: v.images.map((x) => absolute(x.src)),
    brand: { '@type': 'Brand', name: 'InSystemOut' },
    // Без цены предложения нет: вещь закончилась
    ...(v.price
      ? { offers: { '@type': 'Offer', url: absolute(v.href), price: v.price.amount, priceCurrency: v.price.currency, availability: `https://schema.org/${availability[v.status]}`, itemCondition: 'https://schema.org/NewCondition' } }
      : {}),
  }
}

export const listLd = (catalog: Catalog): Data => ({
  ...context,
  '@type': 'ItemList',
  name: catalog.title,
  numberOfItems: catalog.total,
  itemListElement: catalog.items.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: absolute(p.href), name: `${p.name}, ${p.version}` })),
})

export const articleLd = (site: SiteCode, article: Article): Data => ({
  ...context,
  '@type': 'BlogPosting',
  headline: article.title,
  description: article.lead,
  image: absolute(article.image.src),
  inLanguage: sites[site].lang,
  mainEntityOfPage: absolute(article.href),
  ...(article.date ? { datePublished: article.date } : {}),
  dateModified: article.updatedAt,
  author: { '@type': 'Organization', name: 'InSystemOut' },
  publisher: { '@id': absolute('/#organization'), '@type': 'Organization', name: 'InSystemOut' },
})
