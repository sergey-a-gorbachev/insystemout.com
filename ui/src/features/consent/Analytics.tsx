'use client'
import Script from 'next/script'
import { useSyncExternalStore } from 'react'
import { onConsentChange, readConsent } from './store'

/** Счётчик грузится только после «Разрешить все». Адрес скрипта задаёт NEXT_PUBLIC_ANALYTICS_SRC. */
export function Analytics() {
  const consent = useSyncExternalStore(onConsentChange, readConsent, () => undefined)
  const src = process.env.NEXT_PUBLIC_ANALYTICS_SRC
  return consent === 'all' && src ? <Script src={src} strategy="lazyOnload" /> : null
}
