import { OrderResult } from '@/features/checkout/OrderResult'
import { dictionaries } from '@/i18n'
import { serviceMetadata } from '@/seo/metadata'
import { siteOf, type Params } from '../../params'

export async function generateMetadata({ params }: Params) {
  const site = siteOf((await params).site)
  return serviceMetadata(site, dictionaries[site].done.order, '/cart/done/')
}
export default function Page() {
  return <OrderResult />
}
