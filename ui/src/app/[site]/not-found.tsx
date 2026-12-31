'use client'
import { Lost } from '@/sections/misc/Lost'
import { useSite } from '@/i18n/SiteProvider'
import { ButtonLink } from '@/ui/Button'
import { TextLink } from '@/ui/TextLink'

export default function NotFound() {
  const { t, path } = useSite()
  return (
    <Lost code="404" title={t.lost.title} text={t.lost.text}>
      <ButtonLink variant="primary" href={path('/catalog/')}>
        {t.lost.catalog}
      </ButtonLink>
      <TextLink href={path('/')}>{t.lost.home}</TextLink>
    </Lost>
  )
}
