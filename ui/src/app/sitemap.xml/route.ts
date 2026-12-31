import { siteCodes } from '@/config/sites'
import { sitemapIndexXml, xmlResponse } from '@/seo/sitemap'

export const GET = () => xmlResponse(sitemapIndexXml(siteCodes.map((site) => `/sitemaps/${site}.xml`)))
