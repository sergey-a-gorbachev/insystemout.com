import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { getSite } from '@/api/queries'
import { sites, siteUrl } from '@/config/sites'
import { Analytics } from '@/features/consent/Analytics'
import { ConsentBar } from '@/features/consent/ConsentBar'
import { dictionaries } from '@/i18n'
import { SiteProvider } from '@/i18n/SiteProvider'
import { Footer } from '@/sections/layout/Footer'
import { Header } from '@/sections/layout/Header'
import '@/styles/fonts.css'
import '@/styles/iso.css'
import '@/styles/base.css'
import { siteOf, siteParams, type Params } from './params'

export const generateStaticParams = siteParams
export const metadata: Metadata = { metadataBase: new URL(siteUrl) }
export const viewport: Viewport = { themeColor: '#0b0d12' }

/** Файлы шрифтов, нужные первому экрану версии */
const fonts = { ru: ['golos-cyrillic', 'tektur-cyrillic', 'tektur-latin'], en: ['golos-latin', 'tektur-latin'] }

export default async function SiteLayout({ params, children }: Params & { children: ReactNode }) {
  const site = siteOf((await params).site)
  const data = await getSite(site)
  const t = dictionaries[site]
  return (
    <html lang={sites[site].lang}>
      <body>
        {fonts[site].map((name) => (
          <link key={name} rel="preload" as="font" type="font/woff2" href={`/fonts/${name}.woff2`} crossOrigin="" />
        ))}
        <SiteProvider site={site} t={t}>
          <div className="iso-page">
            <a className="skip" href="#main">
              {t.skip}
            </a>
            <Header data={data} />
            <main id="main" tabIndex={-1}>
              {children}
            </main>
            <Footer data={data} />
          </div>
          <ConsentBar {...data.consent} />
          <Analytics />
        </SiteProvider>
      </body>
    </html>
  )
}
