'use client'
import { createContext, useContext, type ReactNode } from 'react'
import { path, type SiteCode } from '@/config/sites'
import type { Dictionary } from './ru'

type Value = { site: SiteCode; t: Dictionary }
const Context = createContext<Value | null>(null)

export function SiteProvider({ site, t, children }: Value & { children: ReactNode }) {
  return <Context value={{ site, t }}>{children}</Context>
}

/** Версия сайта и подписи для клиентских компонентов */
export function useSite() {
  const value = useContext(Context)
  if (!value) throw new Error('useSite нужен SiteProvider')
  return { ...value, path: (to: string) => path(value.site, to) }
}
