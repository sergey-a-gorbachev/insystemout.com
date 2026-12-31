import { Suspense } from 'react'
import { readFilters } from '@/features/catalog/filters'
import { dictionaries } from '@/i18n'
import { siteOf, type Params } from '../../params'
import { catalogMetadata, CatalogSection } from '../../catalog/catalog'

/** Каталог с фильтрами: /catalog/?size=M. Сюда ведёт proxy.ts, в поиск страница не попадает. */
type Props = Params<{ section?: string[] }> & { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ params }: Props) {
  const { site, section } = await params
  return catalogMetadata(siteOf(site), section?.[0] ?? '', true)
}

async function Result({ params, searchParams }: Props) {
  const [{ site, section }, query] = await Promise.all([params, searchParams])
  return <CatalogSection site={siteOf(site)} section={section?.[0] ?? ''} filters={readFilters(query)} />
}

async function Wait({ params }: Params) {
  const site = siteOf((await params).site)
  return (
    <div className="iso-section iso-section--page" style={{ minHeight: '100vh' }}>
      <p className="iso-lead" role="status">
        {dictionaries[site].catalog.loading}
      </p>
    </div>
  )
}

export default function FilterPage(props: Props) {
  return (
    <Suspense fallback={<Suspense><Wait params={props.params} /></Suspense>}>
      <Result {...props} />
    </Suspense>
  )
}
