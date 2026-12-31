/** Данные демо: товары общие для всех версий, тексты и правила у каждой версии свои. */
import { readFileSync } from 'node:fs'

export type SiteCode = 'ru' | 'en'
export type ProductRecord = {
  id: string
  model: string
  path: string
  method: string
  type: string
  gender: string
  level: 'base' | 'rare' | 'epic' | 'collab' | 'legend'
  status: 'in_stock' | 'preorder' | 'made_to_order' | 'out'
  price: { RUB: number; USD: number } | null
  sizes: { label: string; available: boolean }[]
  images: { src: string; width: number; height: number; small?: boolean }[]
  text: Record<SiteCode, { name: string; version: string; type: string }>
}
// Тексты приходят из JSON, их форму проверяет контракт на выходе из API
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Texts = Record<string, any>

const read = (name: string) => JSON.parse(readFileSync(new URL(`./data/${name}.json`, import.meta.url), 'utf8'))

export const texts: Record<SiteCode, Texts> = { ru: read('ru'), en: read('en') }
export const products: ProductRecord[] = read('products')

const initial = structuredClone(products)
export const resetProducts = () => products.splice(0, products.length, ...structuredClone(initial))

export const codes: SiteCode[] = ['ru', 'en']
export const prefix = (site: SiteCode) => (site === 'ru' ? '' : `/${site}`)
export const currency = (site: SiteCode) => (site === 'ru' ? ('RUB' as const) : ('USD' as const))
export const fill = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '')
