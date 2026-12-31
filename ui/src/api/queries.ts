import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import type { SiteCode } from '@/config/sites'
import { request } from './server'
import type { Article, Blog, Catalog, Page, Product, Site, Urls } from './types'

/**
 * Общие данные страниц. Срок кеша — запасной вариант: при изменении Битрикс сбрасывает метку сразу.
 * expire держит страницу неделю, чтобы витрина открывалась, даже если API недоступен.
 */
const WEEK = 604800
const life = (revalidate: number) => cacheLife({ stale: 300, revalidate, expire: WEEK })

export async function getSite(site: SiteCode) {
  'use cache'
  life(3600)
  cacheTag(`site:${site}`)
  const data = await request<Site>('GET /site', site)
  if (!data) throw new Error(`Нет версии сайта ${site}`)
  return data
}

export async function getUrls(site: SiteCode) {
  'use cache'
  life(3600)
  cacheTag(`site:${site}`, 'catalog', 'blog')
  return (await request<Urls>('GET /urls', site)) ?? []
}

export async function getPage(site: SiteCode, code: string) {
  'use cache'
  // На главной есть цены, справка меняется редко
  life(code === 'home' ? 600 : 86400)
  cacheTag(`page:${code}`, ...(code === 'home' ? ['catalog'] : []))
  return request<Page>('GET /pages/{code}', site, code)
}

export async function getCatalog(site: SiteCode, section: string, filters: [string, string][] = []) {
  'use cache'
  life(600)
  cacheTag('catalog')
  return request<Catalog>('GET /catalog', site, '', [['section', section], ...filters])
}

export async function getProduct(site: SiteCode, code: string) {
  'use cache'
  life(3600)
  const product = await request<Product>('GET /products/{code}', site, code)
  cacheTag(`product:${code}`, ...(product?.variants.map((v) => `product:${v.id}`) ?? []))
  return product
}

export async function getBlog(site: SiteCode, section: string) {
  'use cache'
  life(86400)
  cacheTag('blog')
  return request<Blog>('GET /articles', site, '', [['section', section]])
}

export async function getArticle(site: SiteCode, code: string) {
  'use cache'
  life(86400)
  cacheTag('blog', `article:${code}`)
  return request<Article>('GET /articles/{code}', site, code)
}
