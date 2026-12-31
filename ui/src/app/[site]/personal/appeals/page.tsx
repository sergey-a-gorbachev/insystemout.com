import { Appeals } from '@/features/account/Appeals'
import { dictionaries } from '@/i18n'
import { serviceMetadata } from '@/seo/metadata'
import { siteOf, type Params } from '../../params'

export async function generateMetadata({ params }: Params) {
  const site = siteOf((await params).site)
  return serviceMetadata(site, dictionaries[site].account.appeals, '/personal/appeals/')
}
export default function Page() {
  return <Appeals />
}
