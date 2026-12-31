import type { ReactNode } from 'react'
import s from './misc.module.css'

/** Экран 404 и 503 */
export function Lost({ code, title, text, children }: { code: string; title: string; text: string; children: ReactNode }) {
  return (
    <div className={s.ls}>
      <p className={s.big} aria-hidden="true">
        {code}
      </p>
      <div className={s.row}>
        <h1 className="iso-h1">{title}</h1>
        <div>
          <p className={`${s.lost__text} iso-lead`}>
            {text}
          </p>
          <div className={s.acts}>{children}</div>
        </div>
      </div>
    </div>
  )
}
