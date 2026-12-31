import { notFound } from 'next/navigation'
import { getCatalog } from '@/api/queries'
import type { SiteCode } from '@/config/sites'
import { CatalogView } from '@/features/catalog/CatalogView'
import { NONE, toPairs, type Filters } from '@/features/catalog/filters'
import { crumbsLd, JsonLd, listLd } from '@/seo/jsonld'
import { buildMetadata } from '@/seo/metadata'

const find = async (site: SiteCode, section: string, filters: Filters) => (await getCatalog(site, section, toPairs(filters))) ?? notFound()

export async function catalogMetadata(site: SiteCode, section: string, filtered = false) {
  const data = await find(site, section, NONE)
  return buildMetadata(site, filtered ? { ...data, meta: { ...data.meta, index: false } } : data)
}

/** Каталог, метод или категория. Общий для готовой страницы и страницы с фильтрами. */
export async function CatalogSection({ site, section, filters = NONE }: { site: SiteCode; section: string; filters?: Filters }) {
  const data = await find(site, section, filters)
  return (
    <>
      <JsonLd data={[crumbsLd(data.crumbs, { label: data.title, href: data.href }), listLd(data)]} />
      <CatalogView key={data.href} data={data} filters={filters} />
    </>
  )
}
