import Link from 'next/link'
import type { ComponentProps } from 'react'

/**
 * Внутренний адрес открывает без перезагрузки, почту, телефон и чужой сайт — обычной ссылкой.
 * Адрес с # тоже обычный: только так браузер сообщает странице о смене темы.
 * prefetch={false} — для ссылок, по которым ходят редко: их код заранее не грузим.
 */
export function SmartLink({ href, prefetch, ...props }: Omit<ComponentProps<'a'>, 'href'> & { href: string; prefetch?: false }) {
  if (href.startsWith('/') && !href.startsWith('/api/') && !href.includes('#')) return <Link href={href} prefetch={prefetch} {...props} />
  return <a href={href} {...(href.startsWith('http') ? { rel: 'noopener' } : {})} {...props} />
}
