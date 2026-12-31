import 'server-only'
import type { SiteCode } from '@/config/sites'
import { routes } from './contract'

type Route = keyof typeof routes

/** Запрос к API с сервера. Ответ проверяем по контракту: ошибка видна здесь, а не в вёрстке. null — «не найдено». */
export async function request<T>(route: Route, site: SiteCode, id = '', query: [string, string][] = []): Promise<T | null> {
  const path = route.replace('GET ', '').replace(/\{\w+\}/, encodeURIComponent(id))
  const params = new URLSearchParams([['site', site], ...query])
  const response = await fetch(`${process.env.API_URL}/api/v1${path}?${params}`)
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`API ${response.status}: ${route} ${id}`)
  const result = routes[route].response.safeParse(await response.json())
  if (!result.success) throw new Error(`Ответ ${route} ${id} не подходит под контракт: ${result.error.message}`)
  return result.data as T
}
