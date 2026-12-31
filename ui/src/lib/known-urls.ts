import { path, siteCodes, type SiteCode } from '@/config/sites'

/** Страницы, которые есть в каждой версии и не приходят из API */
const SERVICE = ['/cart/', '/cart/order/', '/cart/done/', '/personal/', '/personal/orders/', '/personal/appeals/', '/personal/profile/', '/ui/']
const service = new Set(siteCodes.flatMap((site) => SERVICE.map((to) => path(site, to))))

const REFRESH = 60_000
const RETRY = 5_000
const lists = new Map<SiteCode, { at: number; urls: Set<string> }>()

async function load(site: SiteCode) {
  const response = await fetch(`${process.env.API_URL}/api/v1/urls?site=${site}`, { signal: AbortSignal.timeout(2000) })
  if (!response.ok) throw new Error(String(response.status))
  const entry = { at: Date.now(), urls: new Set(((await response.json()) as { href: string }[]).map((u) => u.href)) }
  lists.set(site, entry)
  return entry
}

/**
 * Есть ли такая страница. Нужна, чтобы несуществующий адрес честно отвечал 404:
 * готовую оболочку Next.js отдаёт с кодом 200 раньше, чем узнаёт, что страницы нет.
 * Список обновляется раз в минуту, а незнакомый адрес проверяется по свежему.
 * API недоступен — пропускаем: страница может быть в кеше.
 */
export async function isKnown(site: SiteCode, href: string) {
  if (service.has(href)) return true
  const saved = lists.get(site)
  const age = saved ? Date.now() - saved.at : Infinity
  if (saved?.urls.has(href)) {
    if (age > REFRESH) void load(site).catch(() => {})
    return true
  }
  if (saved && age < RETRY) return false
  try {
    return (await load(site)).urls.has(href)
  } catch {
    return true
  }
}
