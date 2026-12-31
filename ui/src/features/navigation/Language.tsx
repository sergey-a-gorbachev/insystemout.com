'use client'
import type { MouseEvent } from 'react'
import { path, siteCodes, sites, type SiteCode } from '@/config/sites'
import { useSite } from '@/i18n/SiteProvider'

/** Парная страница указана в hreflang. Если пары нет, открываем главную той версии. */
function alternate(site: SiteCode) {
  const link = document.querySelector<HTMLLinkElement>(`link[rel=alternate][hreflang="${sites[site].lang}"]`)
  return link ? new URL(link.href).pathname : path(site, '/')
}

export function LanguageSelect() {
  const { site, t } = useSite()
  return (
    <label className="iso-header__langbox">
      <span className="iso-hidden">{t.header.language}</span>
      <select className="iso-header__lang" value={site} onChange={(e) => location.assign(alternate(e.target.value as SiteCode))}>
        {siteCodes.map((code) => (
          <option key={code} value={code}>
            {sites[code].label}
          </option>
        ))}
      </select>
    </label>
  )
}

/** Ссылки для меню на телефоне: ведут на главную версии и без скриптов */
export function LanguageLinks() {
  const { site, t } = useSite()
  const open = (code: SiteCode) => (e: MouseEvent) => {
    e.preventDefault()
    location.assign(alternate(code))
  }
  return (
    <div className="iso-menu__langs iso-section--lime" role="group" aria-label={t.header.language}>
      {siteCodes.map((code) => (
        <a key={code} className="iso-tab" href={path(code, '/')} hrefLang={sites[code].lang} aria-current={code === site || undefined} onClick={open(code)}>
          {sites[code].label}
        </a>
      ))}
    </div>
  )
}
