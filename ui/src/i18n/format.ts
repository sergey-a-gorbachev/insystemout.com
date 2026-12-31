import type { Money } from '@/api/types'
import { sites, type SiteCode } from '@/config/sites'

/** Подставляет значения: fill('Фото {n}', { n: 2 }) → «Фото 2» */
export const fill = (template: string, values: Record<string, string | number>) => template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''))

/** Число и слово: «1 вещь», «2 вещи», «5 вещей» */
export function plural(site: SiteCode, n: number, forms: string[]) {
  const rule = new Intl.PluralRules(sites[site].locale).select(n)
  const index = rule === 'one' ? 0 : rule === 'few' ? 1 : 2
  return fill(forms[index] ?? '', { n })
}

/** Рубли без копеек, если их нет: 37 490 ₽. Доллары всегда с центами: $445.90 */
export function formatMoney(site: SiteCode, { amount, currency }: Money) {
  const digits = currency === 'RUB' && Number.isInteger(amount) ? 0 : 2
  return new Intl.NumberFormat(sites[site].locale, { style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(amount)
}

export const formatDate = (site: SiteCode, iso: string) => new Intl.DateTimeFormat(sites[site].locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso))
