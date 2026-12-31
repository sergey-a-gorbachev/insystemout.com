import { expect, test, type APIRequestContext } from '@playwright/test'

/** Проверки без JavaScript: так страницу видят роботы ChatGPT, Claude и Perplexity */
const SITE = 'https://insystemout.com'
const local = (url: string) => url.replace(SITE, '')
const sitemap = async (request: APIRequestContext, site: string) => [...(await (await request.get(`/sitemaps/${site}.xml`)).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => local(m[1]!))

for (const site of ['ru', 'en'])
  test(`${site}: каждая страница из карты сайта готова для поиска`, async ({ request }) => {
    test.setTimeout(120_000)
    const pages = await sitemap(request, site)
    expect(pages.length).toBeGreaterThan(60)
    const titles = new Map<string, string>()
    const links = new Set<string>()
    for (const href of pages) {
      const response = await request.get(href, { maxRedirects: 0 })
      expect(response.status(), href).toBe(200)
      const html = await response.text()
      const visible = html.replace(/<script[\s\S]*?<\/script>/g, '')
      expect(visible.match(/<h1[\s>]/g), `${href}: один h1`).toHaveLength(1)
      expect(html, `${href}: canonical`).toContain(`<link rel="canonical" href="${SITE}${href}"/>`)
      expect(html, `${href}: описание`).toMatch(/<meta name="description" content="[^"]{20,}"/)
      expect(html, `${href}: закрыта от поиска`).not.toContain('noindex')
      const title = /<title>(.*?)<\/title>/.exec(html)![1]!
      expect(titles.get(title), `${href}: заголовок повторяется`).toBeUndefined()
      titles.set(title, href)
      for (const [, , to] of html.matchAll(/<link rel="alternate" hrefLang="([\w-]+)" href="(.*?)"/g)) links.add(local(to!))
      for (const [, to] of visible.matchAll(/<a[^>]* href="(\/[^"#?]*)/g)) links.add(to!)
      for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) JSON.parse(json!)
    }
    for (const href of links) expect((await request.get(href, { maxRedirects: 0 })).status(), `ссылка ${href}`).toBe(200)
  })

test('товар: цена и наличие в HTML и в разметке совпадают', async ({ page }) => {
  await page.goto('/en/catalog/cyberflex/nemeus/nemeus-1-0/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nereus 1.0')
  await expect(page.locator('.iso-price').first()).toHaveText('$445.90')
  await expect(page.getByText('Main fabric and panels: 100% polyester.')).toBeVisible()
  const [product, crumbs] = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!)
  expect(product).toMatchObject({ '@type': 'Product', offers: { price: 445.9, priceCurrency: 'USD', availability: 'https://schema.org/PreOrder' } })
  // Разметка повторяет видимые крошки: Home, Catalog, Nereus 1.0
  expect(crumbs.itemListElement).toHaveLength(3)
})

test('фильтры, корзина и кабинет закрыты от поиска', async ({ request }) => {
  for (const href of ['/catalog/?size=M', '/cart/', '/cart/order/', '/personal/', '/ui/']) expect(await (await request.get(href)).text(), href).toContain('content="noindex')
  const filtered = await (await request.get('/catalog/?size=M')).text()
  expect(filtered).toContain(`<link rel="canonical" href="${SITE}/catalog/"/>`)
})

test('старые адреса и адреса без косой черты: один 301', async ({ request }) => {
  const moves = { '/cyberflex/': '/catalog/cyberflex/', '/en/neorienta/': '/en/catalog/neoriental/', '/catalog/cyberflex/apollo/': '/catalog/cyberflex/apollo/apollo-1-0-black/', '/catalog': '/catalog/', '/ru/blog/': '/blog/' }
  for (const [from, to] of Object.entries(moves)) {
    const response = await request.get(from, { maxRedirects: 0 })
    expect(response.status(), from).toBe(301)
    expect(new URL(response.headers().location!, 'http://x').pathname).toBe(to)
    expect((await request.get(to, { maxRedirects: 0 })).status(), to).toBe(200)
  }
})

test('категории текущего сайта сохранили адреса', async ({ request }) => {
  for (const slug of ['futbolki-uniseks', 'krop-topy', 'muzhskie-palto']) expect((await request.get(`/catalog/${slug}/`)).status()).toBe(200)
})

test('несуществующая страница отвечает 404', async ({ request }) => {
  for (const href of ['/nope/', '/en/a/b/c/', '/catalog/cyberflex/killar/nope/', '/catalog/neoriental/killar/killar_1_0_black/', '/home/']) expect((await request.get(href)).status(), href).toBe(404)
})

test('шрифты кешируются надолго, фото товара отдаются в современном формате', async ({ request }) => {
  const font = await request.get('/fonts/golos.woff2')
  expect(font.headers()['cache-control']).toBe('public, max-age=31536000, immutable')
  const html = await (await request.get('/')).text()
  const photo = html.match(/\/_next\/image\/?\?url=[^"\s,]+/)![0].replaceAll('&amp;', '&')
  expect((await request.get(photo, { headers: { accept: 'image/avif,image/webp' } })).headers()['content-type']).toBe('image/avif')
})
