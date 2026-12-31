import { getUrls } from '@/api/queries'
import { isSite, siteCodes } from '@/config/sites'
import { sitemapXml, xmlResponse } from '@/seo/sitemap'

export const generateStaticParams = () => siteCodes.map((site) => ({ file: `${site}.xml` }))
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const site = (await params).file.replace('.xml', '')
  return isSite(site) ? xmlResponse(sitemapXml(await getUrls(site))) : new Response(null, { status: 404 })
}
