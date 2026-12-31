'use client'
import { useEffect } from 'react'

/** Ссылка вида /service/codex/order/#returns открывает нужную тему, в том числе с той же страницы */
export function useHashTopic(codes: string[], onMatch: (index: number) => void) {
  const known = codes.join()
  useEffect(() => {
    const read = () => {
      const index = known.split(',').indexOf(decodeURIComponent(location.hash.slice(1)))
      if (index >= 0) onMatch(index)
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
    // onMatch — setState, он не меняется
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [known])
}
