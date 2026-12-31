import { notFound } from 'next/navigation'
import { getPage, getSite } from '@/api/queries'
import { Blocks } from '@/sections/registry'
import { homeLd, JsonLd } from '@/seo/jsonld'
import { buildMetadata } from '@/seo/metadata'
import { siteOf, type Params } from './params'

export async function generateMetadata({ params }: Params) {
  const site = siteOf((await params).site)
  const page = await getPage(site, 'home')
  return page ? buildMetadata(site, page) : {}
}

export default async function HomePage({ params }: Params) {
  const site = siteOf((await params).site)
  const [page, data] = await Promise.all([getPage(site, 'home'), getSite(site)])
  if (!page) notFound()
  return (
    <>
      <JsonLd data={homeLd(data)} />
      <Blocks blocks={page.blocks} site={site} />
    </>
  )
}
