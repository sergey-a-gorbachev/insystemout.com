import { siteOf, type Params } from '../params'
import { catalogMetadata, CatalogSection } from './catalog'

export const generateMetadata = async ({ params }: Params) => catalogMetadata(siteOf((await params).site), '')
export default async function CatalogPage({ params }: Params) {
  return <CatalogSection site={siteOf((await params).site)} section="" />
}
