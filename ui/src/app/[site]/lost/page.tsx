import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

/** Сюда proxy.ts отправляет незнакомые адреса. Страница готовится при сборке, поэтому код ответа — 404. */
export const metadata: Metadata = { title: '404 — InSystemOut' }
export const instant = false
export default function LostPage() {
  notFound()
}
