import { expect, test } from 'vitest'
import { en } from './en'
import { formatDate, formatMoney, plural } from './format'
import { ru } from './ru'

const plain = (text: string) => text.replace(/\s/g, ' ')

test('рубли без копеек, доллары с центами', () => {
  expect(plain(formatMoney('ru', { amount: 37490, currency: 'RUB' }))).toBe('37 490 ₽')
  expect(plain(formatMoney('ru', { amount: 37490.5, currency: 'RUB' }))).toBe('37 490,50 ₽')
  expect(formatMoney('en', { amount: 445.9, currency: 'USD' })).toBe('$445.90')
})

test('число и слово согласованы', () => {
  const word = (n: number) => plural('ru', n, ru.catalog.items)
  expect([1, 2, 5, 11, 21, 36].map(word)).toEqual(['1 вещь', '2 вещи', '5 вещей', '11 вещей', '21 вещь', '36 вещей'])
  expect([1, 2].map((n) => plural('en', n, en.catalog.items))).toEqual(['1 item', '2 items'])
})

test('дата не съезжает из-за часового пояса', () => {
  expect(formatDate('en', '2026-12-31')).toBe('December 31, 2026')
  expect(plain(formatDate('ru', '2026-04-02'))).toBe('2 апреля 2026')
  expect(formatDate('ru', '2026-04-02', 'short')).toBe('02.04.2026')
})

test('в английском словаре нет русских строк и пустых мест', () => {
  const walk = (value: unknown): string[] => (typeof value === 'string' ? [value] : Object.values(value as object).flatMap(walk))
  expect(walk(en).filter((x) => !x || /[а-яё]/i.test(x))).toEqual([])
  const holes = (value: unknown) => walk(value).map((x) => (x.match(/\{\w+\}/g) ?? []).sort().join())
  expect(holes(en)).toEqual(holes(ru))
})
