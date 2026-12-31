import { NextResponse, type NextRequest } from 'next/server'
import { redirects } from '@/config/redirects'
import { isKnown } from '@/lib/known-urls'
import { isSite, sites, type SiteCode } from '@/config/sites'

/** Параметры, с которыми каталог становится страницей фильтра */
const FILTERS = ['size', 'gender', 'type', 'method', 'level', 'sort']

/**
 * Адреса сайта:
 * 1. /api/* уходит в API;
 * 2. старые адреса и адреса без косой черты — 301;
 * 3. версия сайта берётся из приставки, у русской приставки нет;
 * 4. незнакомый адрес получает экран 404 с кодом 404;
 * 5. каталог с фильтрами открывает отдельный маршрут, сама категория остаётся готовой страницей.
 */
export async function proxy(request: NextRequest) {
  const url = request.nextUrl.clone()
  const { pathname, search } = url
  if (pathname.startsWith('/api/')) return NextResponse.rewrite(new URL(pathname + search, process.env.API_URL))

  const move = (to: string) => NextResponse.redirect(new URL(to + search, request.url), 301)
  const bare = pathname.replace(/\/+$/, '') || '/'
  const target = redirects[bare]
  if (target) return move(target)
  if (bare !== '/' && !pathname.endsWith('/')) return move(`${bare}/`)
  if (bare === '/ru' || bare.startsWith('/ru/')) return move(pathname.slice(3) || '/')

  const first = pathname.split('/')[1] ?? ''
  const site: SiteCode = isSite(first) && sites[first].prefix ? first : 'ru'
  const rest = pathname.slice(sites[site].prefix.length)
  if (!(await isKnown(site, pathname))) {
    url.pathname = `/${site}/lost/`
    return NextResponse.rewrite(url)
  }
  const filtered = rest.startsWith('/catalog/') && FILTERS.some((key) => url.searchParams.has(key))
  url.pathname = `/${site}${filtered ? rest.replace('/catalog/', '/filter/') : rest}`
  return NextResponse.rewrite(url)
}

export const config = { matcher: ['/((?!_next/|revalidate|sitemaps/|media/|fonts/|.*\\.[a-z0-9]+$).*)'] }
