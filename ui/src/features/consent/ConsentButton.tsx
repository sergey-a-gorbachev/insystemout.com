'use client'
import { useSite } from '@/i18n/SiteProvider'
import { askConsent } from './store'

/** «Cookie» в подвале: изменить выбор можно в любой момент */
export function ConsentButton() {
  const { t } = useSite()
  return (
    <button type="button" onClick={askConsent}>
      {t.header.cookie}
    </button>
  )
}
