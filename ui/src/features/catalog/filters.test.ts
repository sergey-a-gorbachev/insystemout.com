import { expect, test } from 'vitest'
import { countSelected, NONE, readFilters, toggle, toHref, toPairs } from './filters'

test('адрес → выбор → тот же адрес', () => {
  const filters = readFilters({ size: ['M', 'L', 'M'], level: 'epic', sort: 'price-asc' })
  expect(filters.selected.size).toEqual(['L', 'M'])
  expect(countSelected(filters)).toBe(3)
  expect(toHref('/catalog/', filters)).toBe('/catalog/?size=L&size=M&level=epic&sort=price-asc')
})
test('порядок выбора не меняет ключ кеша', () => {
  const a = toggle(toggle(NONE, 'size', 'M'), 'size', 'L')
  const b = toggle(toggle(NONE, 'size', 'L'), 'size', 'M')
  expect(toPairs(a)).toEqual(toPairs(b))
})
test('повторное нажатие снимает фильтр, чужая сортировка отбрасывается', () => {
  expect(toHref('/catalog/', toggle(toggle(NONE, 'type', 'coat'), 'type', 'coat'))).toBe('/catalog/')
  expect(readFilters({ sort: 'drop table' }).sort).toBe('')
})
