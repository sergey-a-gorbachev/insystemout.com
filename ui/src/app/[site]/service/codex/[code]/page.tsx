import { getUrls } from '@/api/queries'
import { path, siteCodes } from '@/config/sites'
import { Content, contentMetadata } from '../../../content'
import { siteOf, type Params } from '../../../params'

const BASE = '/service/codex/'
type Props = Params<{ code: string }>
const read = async ({ params }: Props) => {
  const { site: value, code } = await params
  const site = siteOf(value)
  return { site, code, href: path(site, `${BASE}${code}/`) }
}

export const instant = false

export async function generateStaticParams() {
  const lists = await Promise.all(siteCodes.map(async (site) => (await getUrls(site)).filter((u) => u.href.startsWith(path(site, BASE))).map((u) => ({ site, code: u.href.split('/').at(-2)! }))))
  return lists.flat()
}
export async function generateMetadata(props: Props) {
  const { site, code, href } = await read(props)
  return contentMetadata(site, code, href)
}
export default async function CodexPage(props: Props) {
  return <Content {...await read(props)} />
}
