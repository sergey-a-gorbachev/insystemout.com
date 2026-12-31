import { notFound } from 'next/navigation'
import { getArticle, getUrls } from '@/api/queries'
import { path, siteCodes } from '@/config/sites'
import { ArticleView } from '@/sections/blog/ArticleView'
import { articleLd, crumbsLd, JsonLd } from '@/seo/jsonld'
import { buildMetadata } from '@/seo/metadata'
import { siteOf, type Params } from '../../../params'

type Props = Params<{ section: string; code: string }>

async function find({ params }: Props) {
  const { site: value, section, code } = await params
  const site = siteOf(value)
  const article = await getArticle(site, code.toLowerCase())
  if (!article || article.href !== path(site, `/blog/${section}/${code}/`)) notFound()
  return { site, article }
}

export const instant = false

export async function generateStaticParams() {
  const lists = await Promise.all(
    siteCodes.map(async (site) =>
      (await getUrls(site))
        .filter((u) => u.kind === 'article')
        .map((u) => {
          const [section, code] = u.href.slice(path(site, '/blog/').length).split('/')
          return { site, section: section!, code: code! }
        }),
    ),
  )
  return lists.flat()
}
export async function generateMetadata(props: Props) {
  const { site, article } = await find(props)
  return buildMetadata(site, article)
}
export default async function ArticlePage(props: Props) {
  const { site, article } = await find(props)
  return (
    <>
      <JsonLd data={[articleLd(site, article), crumbsLd(article.nav, { label: article.title, href: article.href })]} />
      <ArticleView article={article} site={site} />
    </>
  )
}
