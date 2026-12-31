/**
 * Снимок страницы: тексты и компоненты с местом, размером и стилем.
 * Тем же кодом сняты эталоны с макетов, поэтому числа сравнимы.
 */
export type Item = { t: 'text' | 'box'; k: string; x: number; y: number; w: number; h: number; s: string }

export const COMPONENTS = ['btn', 'icon-btn', 'tab', 'size', 'option', 'chip', 'info', 'panel', 'field__box', 'select', 'product__shots', 'article', 'line', 'pick', 'qty', 'table', 'acc__btn', 'thermo', 'scale', 'meter', 'status', 'note', 'consent', 'dialog', 'header', 'footer', 'section', 'caption', 'gallery__frame', 'thumb', 'steps', 'spec']

export function snap(components: string[]): Item[] {
  const clean = (text: string) => text.replace(/\s+/g, ' ').trim().toLowerCase()
  const round = (n: number) => Math.round(n * 10) / 10
  const items: Item[] = []
  const add = (t: Item['t'], k: string, r: DOMRect, s: string) => r.width > 2 && items.push({ t, k, x: round(r.left), y: round(r.top + scrollY), w: round(r.width), h: round(r.height), s })
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
  while (walker.nextNode()) {
    const node = walker.currentNode
    const element = node instanceof Element ? node : node.parentElement!
    if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || element.closest('svg, script, style, .iso-hidden, option, .skip')) continue
    const css = getComputedStyle(element)
    if (node.nodeType === Node.TEXT_NODE) {
      const { data } = node as Text
      const text = clean(data)
      if (!text) continue
      // Пробелы по краям в ширину не входят
      const range = document.createRange()
      range.setStart(node, data.length - data.trimStart().length)
      range.setEnd(node, data.trimEnd().length)
      add('text', text, range.getBoundingClientRect(), [css.fontFamily.split(',')[0]!.replace(/["']/g, ''), css.fontSize, css.fontWeight, css.color].join(' '))
      continue
    }
    const name = components.find((c) => element.classList.contains(`iso-${c}`))
    if (name) add('box', name, element.getBoundingClientRect(), [css.backgroundColor, css.paddingTop, css.paddingLeft, css.clipPath === 'none' ? 'plain' : 'cut'].join(' '))
  }
  return items
}
