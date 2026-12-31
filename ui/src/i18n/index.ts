import type { SiteCode } from '@/config/sites'
import { en } from './en'
import { ru, type Dictionary } from './ru'

export type { Dictionary }
export const dictionaries: Record<SiteCode, Dictionary> = { ru, en }
