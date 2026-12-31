import { expect, test } from 'vitest'
import { safeNext } from './next'

test('после входа возвращаем только на свой сайт', () => {
  expect(safeNext('/personal/appeals/', '/x/')).toBe('/personal/appeals/')
  for (const bad of ['//evil.com', '/\\evil.com', 'https://evil.com', 'javascript:alert(1)', '', null]) expect(safeNext(bad, '/x/')).toBe('/x/')
})
