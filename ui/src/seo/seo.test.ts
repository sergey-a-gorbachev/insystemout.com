import { expect, test } from 'vitest'
import type { Product, Urls } from '@/api/types'
import { redirects } from '@/config/redirects'
import { productLd } from './jsonld'
import { languages } from './metadata'
import { sitemapXml } from './sitemap'

test('hreflang только у парных страниц', () => {
  expect(languages({ ru: '/a/', en: '/en/a/' })).toEqual({ ru: 'https://insystemout.com/a/', en: 'https://insystemout.com/en/a/', 'x-default': 'https://insystemout.com/en/a/' })
  expect(languages({ ru: '/a/' })).toEqual({ ru: 'https://insystemout.com/a/' })
})

const variant = { id: 'x', href: '/catalog/x/', version: 'Чёрный', type: 'Худи', status: 'in_stock', price: { amount: 100, currency: 'RUB' }, sizes: [{ label: 'M', available: true }], images: [{ src: '/media/a.webp', width: 1, height: 1, alt: '' }] }
const product = (extra: object) => ({ name: 'Вещь', lead: 'Описание', current: { ...variant, ...extra } }) as unknown as Product
test('у вещи без остатка нет предложения с ценой', () => {
  expect(productLd(product({})).offers).toMatchObject({ price: 100, priceCurrency: 'RUB', availability: 'https://schema.org/InStock' })
  expect(productLd(product({ price: null, status: 'out' })).offers).toBeUndefined()
})
test('в карту сайта не попадает закрытое от поиска', () => {
  const row = (href: string, index: boolean) => ({ href, index, kind: 'page', tags: [], updatedAt: '2026-12-31', alternates: { ru: href } })
  const xml = sitemapXml([row('/a/', true), row('/b/', false)] as Urls)
  expect(xml).toContain('<loc>https://insystemout.com/a/</loc>')
  expect(xml).not.toContain('/b/')
})
test('переадресация идёт одним шагом', () => {
  for (const to of Object.values(redirects)) expect(redirects[to.replace(/\/$/, '')], to).toBeUndefined()
})
