import { path } from '@/config/sites'
import { CheckoutForm } from '@/features/checkout/CheckoutForm'
import { dictionaries } from '@/i18n'
import { serviceMetadata } from '@/seo/metadata'
import { Section } from '@/ui/Section'
import { SmartLink } from '@/ui/SmartLink'
import { siteOf, type Params } from '../../params'

export async function generateMetadata({ params }: Params) {
  const site = siteOf((await params).site)
  return serviceMetadata(site, dictionaries[site].checkout.title, '/cart/order/')
}
export default async function CheckoutPage({ params }: Params) {
  const site = siteOf((await params).site)
  const t = dictionaries[site]
  return (
    <>
      <Section tone="steel" small>
        <nav className="iso-subnav" aria-label={t.checkout.steps}>
          <SmartLink href={path(site, '/cart/')}>{t.cart.title}</SmartLink>
          <span aria-current="page">{t.checkout.step}</span>
        </nav>
        <h1 className="iso-h1">{t.checkout.title}</h1>
      </Section>
      <CheckoutForm />
    </>
  )
}
