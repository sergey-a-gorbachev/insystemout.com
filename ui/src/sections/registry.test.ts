import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { Block } from '@/api/contract'

test('у каждого блока из контракта есть компонент', () => {
  const source = readFileSync(new URL('./registry.tsx', import.meta.url), 'utf8')
  for (const option of Block.options) expect(source).toMatch(new RegExp(`\\n  ${option.shape.type.value}: \\w+,`))
})
