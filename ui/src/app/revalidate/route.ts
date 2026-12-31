import { revalidateTag } from 'next/cache'
import { getUrls } from '@/api/queries'
import { siteCodes } from '@/config/sites'
import { verify } from '@/lib/signature'

/**
 * Битрикс сообщает об изменении: POST { "tags": ["product:123"] } с подписью в x-signature.
 * Сбрасываем метки и сразу открываем затронутые страницы во всех версиях,
 * иначе первый посетитель может получить прежнюю цену.
 */
export async function POST(request: Request) {
  const body = await request.text()
  if (!verify(body, request.headers.get('x-signature'), process.env.REVALIDATE_SECRET)) return Response.json({ error: 'signature' }, { status: 401 })
  const { tags } = JSON.parse(body) as { tags?: string[] }
  if (!Array.isArray(tags) || !tags.length) return Response.json({ error: 'tags' }, { status: 400 })

  // Товар виден и в каталоге
  const all = [...new Set([...tags, ...(tags.some((tag) => tag.startsWith('product:')) ? ['catalog'] : [])])]
  // Список адресов читаем до сброса: он сам лежит под меткой catalog
  const urls = (await Promise.all(siteCodes.map(getUrls))).flat()
  for (const tag of all) revalidateTag(tag, { expire: 0 })

  const pages = urls.filter((url) => url.tags.some((tag) => all.includes(tag))).map((url) => url.href)
  const queue = [...pages]
  const origin = new URL(request.url).origin
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let href = queue.shift(); href; href = queue.shift()) await fetch(origin + href, { cache: 'no-store' }).then((r) => r.arrayBuffer(), () => {})
    }),
  )
  return Response.json({ tags: all, warmed: pages.length })
}
