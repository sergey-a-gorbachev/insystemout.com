import { Suspense } from 'react'
import type { Site } from '@/api/types'
import { path } from '@/config/sites'
import { CartBadge } from '@/features/cart/CartBadge'
import { LanguageSelect } from '@/features/navigation/Language'
import { MobileMenu } from '@/features/navigation/MobileMenu'
import { NavLinks } from '@/features/navigation/NavLinks'
import { dictionaries } from '@/i18n'
import { Icon } from '@/ui/Icon'
import { SmartLink } from '@/ui/SmartLink'

export function Header({ data }: { data: Site }) {
  const t = dictionaries[data.code].header
  return (
    <header className="iso-header">
      <SmartLink className="iso-logo" href={path(data.code, '/')}>
        INSYSTEMOUT
      </SmartLink>
      <nav className="iso-header__nav" aria-label={t.menu}>
        {/* Пока адрес неизвестен, показываем то же меню без отметки раздела */}
        <Suspense fallback={data.menu.map((link) => <SmartLink key={link.href} href={link.href}>{link.label}</SmartLink>)}>
          <NavLinks links={data.menu} />
        </Suspense>
      </nav>
      <LanguageSelect />
      <SmartLink className="iso-header__acc" prefetch={false} href={path(data.code, '/personal/orders/')} aria-label={t.account}>
        <Icon name="account" />
      </SmartLink>
      <CartBadge />
      <MobileMenu links={data.menu} more={[...data.account, ...data.footer.social]} />
    </header>
  )
}
