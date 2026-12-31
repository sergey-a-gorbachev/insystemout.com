import type { MetadataRoute } from 'next'
import { path, siteCodes } from '@/config/sites'
import { absolute } from '@/seo/metadata'

/** Поисковые роботы ИИ пускаем как всех. Закрытые страницы несут noindex, здесь — то, что незачем обходить. */
export default function robots(): MetadataRoute.Robots {
  const closed = ['/cart/', '/personal/', '/ui/'].flatMap((to) => siteCodes.map((site) => path(site, to)))
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/revalidate', ...closed] }], sitemap: absolute('/sitemap.xml') }
}
