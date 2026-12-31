import { notFound } from 'next/navigation'
import { getBlog } from '@/api/queries'
import type { SiteCode } from '@/config/sites'
import { BlogView } from '@/sections/blog/BlogView'
import { buildMetadata } from '@/seo/metadata'

const find = async (site: SiteCode, section: string) => (await getBlog(site, section)) ?? notFound()
export async function blogMetadata(site: SiteCode, section: string) {
  const data = await find(site, section)
  return buildMetadata(site, { ...data, href: data.alternates[site]! })
}
export async function BlogSection({ site, section }: { site: SiteCode; section: string }) {
  return <BlogView data={await find(site, section)} />
}
