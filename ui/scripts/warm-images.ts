/**
 * Готовит фото всех размеров сразу после выкладки: npm run warm -- http://127.0.0.1:3000
 * Без этого первые посетители ждут: пока сервер кодирует AVIF, остальные страницы тоже отвечают медленно.
 * Результат лежит в .next/cache/images, поэтому при следующей выкладке эту папку переносим.
 */
export {}

const base = process.argv[2] ?? 'http://127.0.0.1:3000'
const text = async (path: string) => (await fetch(new URL(path, base))).text()

const map = await text('/sitemap.xml')
const maps = map.includes('<sitemapindex') ? await Promise.all([...map.matchAll(/<loc>([^<]+)</g)].map((m) => text(new URL(m[1]!).pathname))) : [map]
const pages = [...new Set(maps.flatMap((xml) => [...xml.matchAll(/<loc>([^<]+)</g)].map((m) => new URL(m[1]!).pathname)))]

const images = new Set<string>()
for (const page of pages) for (const [url] of (await text(page)).matchAll(/\/_next\/image\/?\?url=[^"\s,]+/g)) images.add(url.replaceAll('&amp;', '&'))

// По два за раз: сервер в это время уже принимает посетителей
const queue = [...images]
const started = Date.now()
let failed = 0
await Promise.all(
  [1, 2].map(async () => {
    for (let url = queue.pop(); url; url = queue.pop()) {
      const response = await fetch(new URL(url, base), { headers: { accept: 'image/avif,image/webp' } })
      await response.arrayBuffer()
      if (!response.ok) failed++
    }
  }),
)
console.log(`Страниц: ${pages.length}, фото: ${images.size}, ошибок: ${failed}, секунд: ${Math.round((Date.now() - started) / 1000)}`)
if (failed) process.exit(1)
