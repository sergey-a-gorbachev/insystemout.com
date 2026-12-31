import type { FacetKey } from '@/api/types'

/** Выбор покупателя живёт в адресе: ?size=M&size=L&level=epic&sort=price-asc */
export const FACETS: FacetKey[] = ['size', 'gender', 'type', 'method', 'level']
export const SORTS = ['price-asc', 'price-desc'] as const
export type Filters = { selected: Record<FacetKey, string[]>; sort: string }

type Source = Record<string, string | string[] | undefined>
const list = (value: string | string[] | undefined) => (value === undefined ? [] : Array.isArray(value) ? value : [value])

export function readFilters(params: Source): Filters {
  const selected = Object.fromEntries(FACETS.map((key) => [key, [...new Set(list(params[key]))].sort()])) as Filters['selected']
  const sort = list(params.sort)[0] ?? ''
  return { selected, sort: (SORTS as readonly string[]).includes(sort) ? sort : '' }
}

/** Пары для API и адреса. Порядок постоянный, поэтому один выбор — одна запись в кеше. */
export const toPairs = ({ selected, sort }: Filters): [string, string][] => [...FACETS.flatMap((key) => selected[key].map((value): [string, string] => [key, value])), ...(sort ? [['sort', sort] as [string, string]] : [])]

export const countSelected = ({ selected }: Filters) => FACETS.reduce((n, key) => n + selected[key].length, 0)

export function toggle(filters: Filters, key: FacetKey, value: string): Filters {
  const now = filters.selected[key]
  const next = now.includes(value) ? now.filter((v) => v !== value) : [...now, value].sort()
  return { ...filters, selected: { ...filters.selected, [key]: next } }
}
export const toHref = (base: string, filters: Filters) => {
  const query = new URLSearchParams(toPairs(filters)).toString()
  return query ? `${base}?${query}` : base
}
export const NONE: Filters = readFilters({})
