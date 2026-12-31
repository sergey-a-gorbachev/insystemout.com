import { getUrls } from '@/api/queries'
import { path, siteCodes } from '@/config/sites'
import { siteOf, type Params } from '../../params'
import { blogMetadata, BlogSection } from '../list'

type Props = Params<{ section: string }>

export const instant = false

export async function generateStaticParams() {
  const lists = await Promise.all(siteCodes.map(async (site) => (await getUrls(site)).filter((u) => u.kind === 'blog' && u.href !== path(site, '/blog/')).map((u) => ({ site, section: u.href.split('/').at(-2)! }))))
  return lists.flat()
}
export async function generateMetadata({ params }: Props) {
  const { site, section } = await params
  return blogMetadata(siteOf(site), section)
}
export default async function BlogSectionPage({ params }: Props) {
  const { site, section } = await params
  return <BlogSection site={siteOf(site)} section={section} />
}
