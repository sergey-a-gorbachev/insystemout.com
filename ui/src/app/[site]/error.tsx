'use client'
import { Lost } from '@/sections/misc/Lost'
import { useSite } from '@/i18n/SiteProvider'
import { Button } from '@/ui/Button'
import { TextLink } from '@/ui/TextLink'

/** API недоступен, а страницы ещё нет в кеше */
export default function ErrorPage() {
  const { t } = useSite()
  return (
    <Lost code="503" title={t.pause.title} text={t.pause.text}>
      <Button variant="primary" onClick={() => location.reload()}>
        {t.pause.retry}
      </Button>
      <TextLink href="mailto:insystemout@yandex.ru">{t.pause.mail}</TextLink>
    </Lost>
  )
}
