'use client'
import type { ReactNode } from 'react'
import { api } from '@/api/browser'
import type { Account } from '@/api/types'
import { useSite } from '@/i18n/SiteProvider'
import { SmartLink } from '@/ui/SmartLink'
import { Section } from '@/ui/Section'
import { TextButton } from '@/ui/TextLink'
import s from './account.module.css'

type Props = { account: Account | null; active?: number; section: 'orders' | 'appeals'; children: ReactNode }

/** Общая рамка кабинета: уровень, опыт и разделы. Каждый раздел — своя страница. */
export function AccountFrame({ account, active, section, children }: Props) {
  const { site, t, path } = useSite()
  const a = t.account
  const logout = async () => {
    await api(site, 'POST', '/auth/logout')
    location.assign(path('/personal/'))
  }
  const level = account?.level
  const part = level ? Math.round((level.exp / level.next) * 100) : 0
  return (
    <div className={s.account}>
      <Section tone="steel" small>
        <div className="iso-section__head" style={{ marginBottom: 0 }}>
          <h1 className="iso-h1">{a.title}</h1>
          <TextButton onClick={logout}>{a.logout}</TextButton>
        </div>
      </Section>
      <Section tone="lime" small className={s.rank} aria-label={a.yourLevel}>
        <div className="iso-info">
          {a.level}
          <div className="iso-info__key iso-number">{level?.label ?? '…'}</div>
          <p className="iso-small">{account?.user.name}</p>
        </div>
        <div className="iso-info">
          {a.next}
          <div className="iso-info__key iso-number">{level ? `${level.next - level.exp} EXP` : '…'}</div>
          <div className="iso-meter" role="progressbar" aria-label={a.exp} aria-valuenow={part} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${part}%` }} />
          </div>
        </div>
        <div className="iso-info">
          {active === undefined ? a.exp : a.active}
          <div className="iso-info__key iso-number">{active ?? level?.exp ?? '…'}</div>
          <p className="iso-small">{level?.text}</p>
        </div>
      </Section>
      <div className="iso-split">
        <nav className="iso-split__side" aria-label={a.sections}>
          {(['orders', 'appeals'] as const).map((x) => (
            <SmartLink key={x} className="iso-tab iso-tab--wide" href={path(`/personal/${x}/`)} aria-current={x === section ? 'page' : undefined}>
              {a[x]}
            </SmartLink>
          ))}
        </nav>
        <div>
          <h2 className="iso-h2" style={{ marginBottom: 'var(--space-8)' }}>
            {a[section]}
          </h2>
          {children}
        </div>
      </div>
    </div>
  )
}
