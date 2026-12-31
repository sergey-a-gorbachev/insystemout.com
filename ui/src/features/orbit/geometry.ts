/** Геометрия орбиты: чистые функции без React, их проверяют тесты */
export const TURN = 2 * Math.PI
const round = (v: number) => Math.round(v * 10) / 10

/** Вещь, которая при этом повороте стоит впереди */
export const nearest = (rotation: number, n: number) => ((Math.round(-rotation / (TURN / n)) % n) + n) % n
/** Поворот, при котором впереди вещь index. Кольцо идёт к ней коротким путём. */
export function rotationTo(index: number, n: number, from: number) {
  const target = (-index * TURN) / n
  return target + Math.round((from - target) / TURN) * TURN
}
/** Ближайшее ровное положение кольца */
export const snap = (rotation: number, n: number) => Math.round(rotation / (TURN / n)) * (TURN / n)

/** Размеры сцены под ширину блока. small — телефон и узкий планшет: кольцо стоит в потоке страницы. */
export function layout(w: number) {
  const small = w < 860
  const k = Math.min(1, w / 1440)
  const gutter = Math.max(16, Math.min(72, w * 0.05), (w - 1600) / 2)
  const cardW = small ? Math.min(330, w * 0.66) : 230 + 190 * k * k
  const photoW = cardW - 16
  const photoH = (photoW * 962) / 749
  const cardH = photoH + 56
  const cx = small ? w / 2 : w * (0.655 + 0.035 * (1 - k))
  const top = small ? 20 : 70
  const rx = small ? w * 0.4 : w * (0.268 - 0.03 * (1 - k))
  const ry = small ? Math.max(58, Math.min(84, w * 0.165)) : 60 + 48 * k
  const cy = top + cardH * 0.9
  const node = small ? 62 : 76 + 36 * k
  const height = small ? Math.ceil(cy + ry + node / 2 + 32) : 820
  return { small, gutter, cardW, cardH, photoW, photoH, left: cx - cardW / 2, top, cx, cy, rx, ry, node, height, panel: small ? w : gutter + Math.min(372, w * 0.285) }
}
export type OrbitLayout = ReturnType<typeof layout>

export function nodeAt(l: OrbitLayout, index: number, n: number, rotation: number) {
  const angle = (index * TURN) / n + rotation
  const depth = Math.cos(angle)
  const size = Math.max(44, l.node * (0.78 + 0.22 * depth))
  return {
    left: round(l.cx + l.rx * Math.sin(angle) - size / 2),
    top: round(l.cy + l.ry * depth - size / 2),
    zIndex: depth > -0.05 ? 100 + Math.round(depth * 50) : 20 + Math.round(depth * 10),
    size: round(size),
    shade: round((1 - depth) * 0.28),
  }
}
export const arc = ({ cx, cy, rx, ry }: OrbitLayout, scale: number, sweep: 0 | 1) => `M${cx - rx * scale} ${cy}A${rx * scale} ${ry * scale} 0 0 ${sweep} ${cx + rx * scale} ${cy}`
