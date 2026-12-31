'use client'
import { useEffect, useState } from 'react'
import { api, onCartChange } from '@/api/browser'
import type { Me } from '@/api/types'
import { fill } from '@/i18n/format'
import { useSite } from '@/i18n/SiteProvider'
import { Icon } from '@/ui/Icon'
import { SmartLink } from '@/ui/SmartLink'

/** Счётчик корзины. Страница одинакова для всех, число загружает браузер. */
export function CartBadge() {
  const { site, t, path } = useSite()
  const [count, setCount] = useState(0)
  useEffect(() => {
    api<Me>(site, 'GET', '/me').then((me) => setCount(me.cartCount), () => {})
    return onCartChange(setCount)
  }, [site])
  return (
    <SmartLink className="iso-header__cart" href={path('/cart/')} aria-label={fill(t.header.cart, { n: count })} prefetch={false}>
      <Icon name="cart" />
      <span>{count}</span>
    </SmartLink>
  )
}
