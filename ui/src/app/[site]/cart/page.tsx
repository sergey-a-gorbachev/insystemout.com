import { CartView } from '@/features/cart/CartView'
import { dictionaries } from '@/i18n'
import { serviceMetadata } from '@/seo/metadata'
import { Section } from '@/ui/Section'
import { siteOf, type Params } from '../params'

export async function generateMetadata({ params }: Params) {
  const site = siteOf((await params).site)
  return serviceMetadata(site, dictionaries[site].cart.title, '/cart/')
}
export default async function CartPage({ params }: Params) {
  const t = dictionaries[siteOf((await params).site)]
  return (
    <>
      <Section tone="steel" small>
        <h1 className="iso-display">{t.cart.title}</h1>
      </Section>
      <CartView />
    </>
  )
}
