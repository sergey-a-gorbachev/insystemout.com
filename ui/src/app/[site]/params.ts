import { notFound } from 'next/navigation'
import { isSite, siteCodes } from '@/config/sites'

export type Params<T = unknown> = { params: Promise<{ site: string } & T> }
export const siteParams = () => siteCodes.map((site) => ({ site }))
export function siteOf(value: string) {
  if (!isSite(value)) notFound()
  return value
}
