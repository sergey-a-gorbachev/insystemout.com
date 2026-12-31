/** Согласие на статистику. Хранится в cookie, чтобы его видел и сервер. */
export type Consent = 'essential' | 'all'
const NAME = 'iso_consent'
const OPEN = 'iso:consent-open'
const CHANGE = 'iso:consent-change'

export const readConsent = () => /(?:^|;\s*)iso_consent=(essential|all)/.exec(document.cookie)?.[1] as Consent | undefined
export function saveConsent(value: Consent) {
  document.cookie = `${NAME}=${value}; path=/; max-age=31536000; samesite=lax`
  window.dispatchEvent(new Event(CHANGE))
}
export const askConsent = () => window.dispatchEvent(new Event(OPEN))
const on = (name: string) => (listener: () => void) => {
  window.addEventListener(name, listener)
  return () => window.removeEventListener(name, listener)
}
export const onAskConsent = on(OPEN)
export const onConsentChange = on(CHANGE)
