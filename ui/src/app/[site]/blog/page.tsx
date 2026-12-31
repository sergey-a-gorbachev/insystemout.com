import { siteOf, type Params } from '../params'
import { blogMetadata, BlogSection } from './list'

export const generateMetadata = async ({ params }: Params) => blogMetadata(siteOf((await params).site), '')
export default async function BlogPage({ params }: Params) {
  return <BlogSection site={siteOf((await params).site)} section="" />
}
