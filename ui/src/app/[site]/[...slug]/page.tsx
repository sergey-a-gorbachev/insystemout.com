import { getUrls } from '@/api/queries'
import { path, siteCodes } from '@/config/sites'
import { Content, contentMetadata } from '../content'
import { siteOf, type Params } from '../params'

/** Отдельные страницы версии: /sizes/, /withdraw/, позже /de/impressum/. Чего нет в API, то 404. */
type Props = Params<{ slug: string[] }>
const read = async ({ params }: Props) => {
  const { site: value, slug } = await params
  const site = siteOf(value)
  return { site, code: slug.join('--'), href: path(site, `/${slug.join('/')}/`) }
}

export const instant = false

export async function generateStaticParams() {
  const lists = await Promise.all(
    siteCodes.map(async (site) =>
      (await getUrls(site))
        .filter((u) => u.kind === 'page')
        .map((u) => u.href.slice(path(site, '/').length).split('/').filter(Boolean))
        .filter((slug) => slug.length === 1)
        .map((slug) => ({ site, slug })),
    ),
  )
  return lists.flat()
}
export async function generateMetadata(props: Props) {
  const { site, code, href } = await read(props)
  return contentMetadata(site, code, href)
}
export default async function ContentPage(props: Props) {
  return <Content {...await read(props)} />
}
