/** Открытая часть API: страницы, каталог, товар, блог. Не зависит от покупателя, поэтому кешируется. */
import { codes, currency, fill, prefix, products, texts, type ProductRecord, type SiteCode, type Texts } from './data.ts'

const UPDATED = '2026-12-31'
const pair = (path: string, sites: SiteCode[] = codes) => Object.fromEntries(sites.map((site) => [site, prefix(site) + path]))

/* ---------- товар ---------- */
export function card(p: ProductRecord, site: SiteCode) {
  const t = texts[site].catalog
  const { name, version, type } = p.text[site]
  return {
    id: p.id,
    href: `${prefix(site)}/catalog/${p.path}`,
    name,
    version,
    type,
    method: t.methods[p.method][0] as string,
    level: { code: p.level, label: t.levels[p.level] as string },
    status: p.status,
    price: p.price && p.status !== 'out' ? { amount: p.price[currency(site)], currency: currency(site) } : null,
    images: p.images.map((image, i) => ({ ...image, alt: i ? '' : `${type} ${name}, ${version}` })),
  }
}

function variant(p: ProductRecord, site: SiteCode) {
  const t = texts[site].catalog
  return {
    ...card(p, site),
    images: p.images.map((image, i) => ({ ...image, alt: `${p.text[site].name}, ${p.text[site].version}, ${i + 1}` })),
    sizes: p.sizes,
    statusLabel: t.status[p.status],
    ...(p.status === 'made_to_order' ? { rules: t.rules } : {}),
  }
}

const RANKS = ['base', 'rare', 'epic', 'collab', 'legend']

export function product(code: string, site: SiteCode) {
  const p = products.find((x) => x.id === code)
  if (!p) return null
  const t = texts[site]
  const c = t.catalog
  const { name, version, type } = p.text[site]
  const details = t.details[p.id]
  const values = { name, version, type, level: c.levels[p.level], method: c.methods[p.method][0] }
  // У Нереуса две чёрные версии: в заголовке их различает уровень
  const twin = products.some((x) => x !== p && x.model === p.model && x.text[site].version === version)
  const title = fill(c.seo.product, values) + (twin ? `, ${values.level}` : '')
  const facts = [
    [c.facets.find((f: string[]) => f[0] === 'method')[1], values.method],
    [c.facets.find((f: string[]) => f[0] === 'level')[1], values.level],
    [c.facets.find((f: string[]) => f[0] === 'gender')[1], c.genders[p.gender]],
  ].map(([label, value]) => ({ name: label, value }))
  return {
    id: p.id,
    name,
    lead: details?.lead ?? `${type}, ${version}. ${c.methods[p.method][1]}`,
    ...(details?.note ? { note: details.note } : {}),
    crumbs: [
      { label: c.home, href: `${prefix(site)}/` },
      { label: c.title, href: `${prefix(site)}/catalog/` },
    ],
    current: variant(p, site),
    // Сначала самые редкие
    variants: products.filter((x) => x.model === p.model).sort((x, y) => RANKS.indexOf(y.level) - RANKS.indexOf(x.level)).map((x) => variant(x, site)),
    hero: details?.hero ?? 'gallery',
    ...(details?.stage ? { stage: details.stage } : {}),
    sizeChart: c.sizeChart,
    blocks: details?.blocks ?? [{ type: 'summary', care: [], print: [], facts }],
    meta: { title, description: details?.lead ?? fill(c.seo.productText, values), image: p.images[0]?.src, index: true },
    alternates: pair(`/catalog/${p.path}`),
    updatedAt: UPDATED,
  }
}

/* ---------- каталог ---------- */
type Filters = Record<'size' | 'gender' | 'type' | 'method' | 'level', string[]>
const fits = (p: ProductRecord, key: keyof Filters, value: string) =>
  key === 'size' ? p.sizes.some((s) => s.label === value && s.available) : p[key] === value

export function catalog(section: string, query: URLSearchParams, site: SiteCode) {
  const c = texts[site].catalog
  const method = section in c.methods ? section : ''
  const category = c.categories[section]
  if (section && !method && !category) return null

  const base = products.filter((p) => (!method || p.method === method) && (!category || (p.gender === category.gender && (!category.type || p.type === category.type))))
  const keys = ['size', 'gender', 'type', 'method', 'level'] as const
  const filters = Object.fromEntries(keys.map((key) => [key, query.getAll(key)])) as Filters
  const pass = (p: ProductRecord, skip?: string) => keys.every((key) => key === skip || !filters[key].length || filters[key].some((v) => fits(p, key, v)))

  const items = base.filter((p) => pass(p))
  const sort = query.get('sort')
  if (sort === 'price-asc' || sort === 'price-desc') {
    const cost = (p: ProductRecord) => (p.status === 'out' ? null : (p.price?.RUB ?? null))
    items.sort((a, b) => {
      const [x, y] = [cost(a), cost(b)]
      if (x === null || y === null) return (x === null ? 1 : 0) - (y === null ? 1 : 0)
      return sort === 'price-asc' ? x - y : y - x
    })
  }

  // В категории пол и тип уже выбраны, в методе — метод
  const hidden = category ? ['gender', ...(category.type ? ['type'] : [])] : method ? ['method'] : []
  const labels: Texts = { gender: c.genders, type: c.types, method: Object.fromEntries(Object.entries<string[]>(c.methods).map(([k, v]) => [k, v[0]])), level: c.levels }
  const path = `/catalog/${section ? `${section}/` : ''}`
  const title = method ? c.methods[method][0] : (category?.title ?? c.title)
  return {
    title,
    ...(method ? { lead: c.methods[method][1] } : {}),
    href: prefix(site) + path,
    crumbs: [{ label: c.home, href: `${prefix(site)}/` }, ...(section ? [{ label: c.title, href: `${prefix(site)}/catalog/` }] : [])],
    meta: { title: fill(c.seo.section, { x: title }), description: fill(c.seo.sectionText, { x: title }), index: true },
    alternates: pair(path),
    items: items.map((p) => card(p, site)),
    total: items.length,
    facets: c.facets
      .filter(([key]: [string]) => !hidden.includes(key))
      .map(([key, label, values]: [keyof Filters, string, string[]]) => ({
        key,
        title: label,
        values: values.map((value) => ({
          value,
          label: labels[key]?.[value] ?? value,
          count: base.filter((p) => pass(p, key) && fits(p, key, value)).length,
          ...(key === 'level' ? { level: value } : {}),
        })),
      })),
    categories: c.tabs.map(([gender, label]: [string, string]) => ({
      label,
      items: Object.entries<Texts>(c.categories)
        .filter(([, x]) => x.gender === gender)
        .map(([slug, x]) => ({ label: x.name, href: `${prefix(site)}/catalog/${slug}/`, image: x.image, current: slug === section })),
    })),
    empty: { text: c.empty.text, action: { label: c.empty.action, href: `${prefix(site)}/catalog/` } },
  }
}

/* ---------- страницы: ссылки на товары раскрываем в карточки ---------- */
const byId = (id: string) => products.find((p) => p.id === id)!
function expand(block: Texts, site: SiteCode): Texts {
  if (block.type === 'rarity')
    return {
      ...block,
      levels: block.levels.map((x: Texts) => ({
        level: { code: x.level, label: texts[site].catalog.levels[x.level] },
        text: x.text,
        products: x.products.map((id: string) => card(byId(id), site)),
      })),
    }
  if (block.products) return { ...block, products: block.products.map((id: string) => card(byId(id), site)) }
  return block
}

const pageOf = (site: SiteCode, code: string) => texts[site].pages.find((p: Texts) => p.code === code)
export function page(code: string, site: SiteCode) {
  const p = pageOf(site, code)
  if (!p) return null
  const sites = codes.filter((x) => pageOf(x, code))
  return { code, href: prefix(site) + p.path, meta: p.meta, alternates: pair(p.path, sites), blocks: p.blocks.map((b: Texts) => expand(b, site)), updatedAt: UPDATED }
}

/* ---------- блог ---------- */
const teaser = ({ href, title, text, category, image, focus }: Texts) => ({ href, title, text, category, image: { ...image, alt: '' }, focus })

export function blog(section: string, site: SiteCode) {
  const b = texts[site].blog
  const group = Object.keys(b.groups).find((key) => b.groups[key][0] === section)
  if (section && !group) return null
  const path = `/blog/${section ? `${section}/` : ''}`
  const tab = (label: string, href: string, count: number, current: boolean) => ({ label, href: prefix(site) + href, count, current })
  return {
    title: group ? b.groups[group][1] : b.title,
    lead: b.lead,
    meta: group ? { ...b.meta, title: `${b.groups[group][1]} — InSystemOut` } : b.meta,
    alternates: pair(path),
    categories: [
      tab(b.all, '/blog/', b.items.length, !group),
      ...Object.entries<string[]>(b.groups).map(([key, [slug, label]]) => tab(label!, `/blog/${slug}/`, b.items.filter((x: Texts) => String(x.group) === key).length, key === group)),
    ],
    items: b.items.filter((x: Texts) => !group || String(x.group) === group).map(teaser),
  }
}

/** Похожие статьи: сначала те, что выбрал редактор, потом из той же рубрики */
function related(a: Texts, items: Texts[]) {
  const chosen = (a.more ?? []).map((code: string) => items.find((x) => x.code === code)).filter(Boolean)
  const same = items.filter((x) => x !== a && x.group === a.group && !chosen.includes(x))
  return [...chosen, ...same].slice(0, 3)
}

export function article(code: string, site: SiteCode) {
  const find = (s: SiteCode) => texts[s].blog.items.find((x: Texts) => x.code === code)
  const a = find(site)
  if (!a) return null
  const b = texts[site].blog
  return {
    title: a.title,
    lead: a.text,
    href: a.href,
    ...(a.date ? { date: a.date } : {}),
    image: a.image,
    focus: a.focus,
    nav: [
      { label: b.all, href: `${prefix(site)}/blog/` },
      { label: a.category, href: `${prefix(site)}/blog/${b.groups[a.group][0]}/` },
    ],
    sections: a.sections ?? [],
    action: b.action,
    more: related(a, b.items).map(teaser),
    // Пока нет текста статьи, страница не попадает в поиск
    meta: { title: `${a.title} — InSystemOut`, description: a.text, image: a.image.src, index: Boolean(a.sections) },
    alternates: pair(a.path, codes.filter(find)),
    updatedAt: a.date ?? UPDATED,
  }
}

/* ---------- все адреса версии ---------- */
export function urls(site: SiteCode) {
  const t = texts[site]
  const row = (kind: string, x: Texts | null, tags: string[]) => ({
    href: x!.href ?? x!.alternates[site],
    kind,
    tags,
    updatedAt: x!.updatedAt ?? UPDATED,
    index: x!.meta.index ?? true,
    alternates: x!.alternates,
  })
  const none = new URLSearchParams()
  const sections = ['', ...Object.keys(t.catalog.methods), ...Object.keys(t.catalog.categories)]
  return [
    ...t.pages.map((p: Texts) => row('page', page(p.code, site), [`page:${p.code}`, ...(p.code === 'home' ? ['catalog'] : [])])),
    ...sections.map((s) => row('catalog', catalog(s, none, site), ['catalog'])),
    ...products.map((p) => row('product', { ...product(p.id, site), href: `${prefix(site)}/catalog/${p.path}` }, [`product:${p.id}`, ...products.filter((x) => x.model === p.model && x !== p).map((x) => `product:${x.id}`)])),
    ...['', ...Object.values<string[]>(t.blog.groups).map((g) => g[0]!)].map((s) => row('blog', blog(s, site), ['blog'])),
    ...t.blog.items.map((a: Texts) => row('article', article(a.code, site), ['blog', `article:${a.code}`])),
  ]
}
export const site = (code: SiteCode) => texts[code].site
