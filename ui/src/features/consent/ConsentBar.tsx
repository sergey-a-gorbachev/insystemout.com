'use client'
import { useEffect, useState, useSyncExternalStore } from 'react'
import type { Site } from '@/api/types'
import { useSite } from '@/i18n/SiteProvider'
import { Button } from '@/ui/Button'
import { TextLink } from '@/ui/TextLink'
import { onAskConsent, onConsentChange, readConsent, saveConsent, type Consent } from './store'

/** Полоса согласия: первый визит и повторно по кнопке в подвале */
export function ConsentBar({ text, link }: Site['consent']) {
  const { t } = useSite()
  const saved = useSyncExternalStore(onConsentChange, readConsent, () => 'essential' as const)
  const [asked, setAsked] = useState(false)
  useEffect(() => onAskConsent(() => setAsked(true)), [])
  if (saved && !asked) return null
  const choose = (value: Consent) => () => {
    saveConsent(value)
    setAsked(false)
  }
  return (
    <div className="consent-dock">
      <div className="iso-page">
        <section className="iso-consent" aria-label={t.consent.label}>
          <p>
            {text} {link && <TextLink href={link.href}>{link.label}</TextLink>}
          </p>
          <div className="iso-consent__btns">
            <Button size="m" onClick={choose('essential')}>
              {t.consent.essential}
            </Button>
            <Button size="m" onClick={choose('all')}>
              {t.consent.all}
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}
