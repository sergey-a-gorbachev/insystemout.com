import type { Metadata } from 'next'
import { Kit } from '@/sections/kit/Kit'

export const metadata: Metadata = { title: 'Компоненты — InSystemOut', robots: { index: false, follow: false } }
export default function KitPage() {
  return <Kit />
}
