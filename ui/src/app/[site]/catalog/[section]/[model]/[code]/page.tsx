import { notFound } from 'next/navigation'
import { getProduct, getUrls } from '@/api/queries'
import { path, siteCodes } from '@/config/sites'
import { ProductHero } from '@/sections/product/ProductHero'
import { Blocks } from '@/sections/registry'
import { crumbsLd, JsonLd, productLd } from '@/seo/jsonld'
import { buildMetadata } from '@/seo/metadata'
import { siteOf, type Params } from '../../../../params'

type Props = Params<{ section: string; model: string; code: string }>

/** Вещь открывается только по своему адресу: ошибка в пути — это 404, а не вторая копия страницы */
async function find({ params }: Props) {
  const { site: value, section, model, code } = await params
  const site = siteOf(value)
  const product = await getProduct(site, code)
  if (!product || product.current.href !== path(site, `/catalog/${section}/${model}/${code}/`)) notFound()
  return { site, product }
}

export const instant = false

export async function generateStaticParams() {
  const lists = await Promise.all(
    siteCodes.map(async (site) =>
      (await getUrls(site))
        .filter((u) => u.kind === 'product')
        .map((u) => {
          const [section, model, code] = u.href.slice(path(site, '/catalog/').length).split('/')
          return { site, section: section!, model: model!, code: code! }
        }),
    ),
  )
  return lists.flat()
}
export async function generateMetadata(props: Props) {
  const { site, product } = await find(props)
  return buildMetadata(site, { ...product, href: product.current.href })
}

export default async function ProductPage(props: Props) {
  const { site, product } = await find(props)
  return (
    <>
      <JsonLd data={[productLd(product), crumbsLd(product.crumbs, { label: product.name, href: product.current.href })]} />
      <ProductHero product={product} site={site} />
      <Blocks blocks={product.blocks} site={site} />
    </>
  )
}
