import { notFound } from 'next/navigation'
import { getPage } from '@/api/queries'
import type { SiteCode } from '@/config/sites'
import { Blocks } from '@/sections/registry'
import { buildMetadata } from '@/seo/metadata'

/** Страница из блоков. Открывается только по своему адресу, иначе — 404. */
async function find(site: SiteCode, code: string, href: string) {
  const page = await getPage(site, code)
  if (!page || page.href !== href) notFound()
  return page
}
export const contentMetadata = async (site: SiteCode, code: string, href: string) => buildMetadata(site, await find(site, code, href))
export async function Content({ site, code, href }: { site: SiteCode; code: string; href: string }) {
  const page = await find(site, code, href)
  return <Blocks blocks={page.blocks} site={site} />
}
