import { expect, test } from 'vitest'
import { layout, nearest, rotationTo, snap, TURN } from './geometry'

test('поворот к вещи ставит вперёд именно её', () => {
  for (const n of [4, 7, 11]) for (let i = 0; i < n; i++) expect(nearest(rotationTo(i, n, 0.7), n)).toBe(i)
})
test('кольцо идёт коротким путём', () => {
  expect(Math.abs(rotationTo(10, 11, 0))).toBeLessThan(TURN / 2)
})
test('после перетаскивания положение ровное', () => {
  expect(snap(0.1, 8)).toBeCloseTo(0)
})
test('кольцо и карточка помещаются на любой ширине', () => {
  for (const w of [288, 320, 390, 768, 1024, 1440, 2560]) {
    const l = layout(w)
    expect(l.left).toBeGreaterThanOrEqual(0)
    expect(l.left + l.cardW).toBeLessThanOrEqual(w)
    expect(l.cx - l.rx).toBeGreaterThanOrEqual(0)
    expect(l.cx + l.rx).toBeLessThanOrEqual(w)
  }
})
