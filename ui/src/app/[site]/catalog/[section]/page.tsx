import { getUrls } from '@/api/queries'
import { path, siteCodes } from '@/config/sites'
import { siteOf, type Params } from '../../params'
import { catalogMetadata, CatalogSection } from '../catalog'

type Props = Params<{ section: string }>

export const instant = false

export async function generateStaticParams() {
  const lists = await Promise.all(siteCodes.map(async (site) => (await getUrls(site)).filter((u) => u.kind === 'catalog' && u.href !== path(site, '/catalog/')).map((u) => ({ site, section: u.href.split('/').at(-2)! }))))
  return lists.flat()
}
export async function generateMetadata({ params }: Props) {
  const { site, section } = await params
  return catalogMetadata(siteOf(site), section)
}
export default async function SectionPage({ params }: Props) {
  const { site, section } = await params
  return <CatalogSection site={siteOf(site)} section={section} />
}
