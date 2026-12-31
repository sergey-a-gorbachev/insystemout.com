'use client'
import { usePathname } from 'next/navigation'

/** Видимый адрес. На сервере путь ещё содержит внутреннюю приставку /ru, в браузере её нет. */
export const useVisiblePath = () => usePathname().replace(/^\/ru(?=\/)/, '')
