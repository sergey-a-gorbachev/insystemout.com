'use client'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { api, ApiError } from '@/api/browser'
import { useSite } from '@/i18n/SiteProvider'

/** Данные кабинета. Без входа отправляет на страницу входа и потом возвращает обратно. */
export function useAccountData<T>(address: string) {
  const { site, t, path } = useSite()
  const router = useRouter()
  const [data, setData] = useState<T | null>(null)
  const [problem, setProblem] = useState('')
  const login = path('/personal/')
  const load = useCallback(
    () =>
      api<T>(site, 'GET', address).then(setData, (error) => {
        if (error instanceof ApiError && error.status === 401) router.replace(`${login}?next=${encodeURIComponent(location.pathname)}`)
        else setProblem((error instanceof ApiError && error.message) || t.error.offline)
      }),
    [site, address, router, login, t],
  )
  useEffect(() => {
    void load()
  }, [load])
  return { data, setData, problem, reload: load }
}
