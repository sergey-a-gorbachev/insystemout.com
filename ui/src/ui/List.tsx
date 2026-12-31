import type { ReactNode } from 'react'
import { cx } from './cx'

/** Пункт списка: точка, номер или простой абзац */
export function Item({ marker = 'dot', number, title, children, slate }: { marker?: 'dot' | 'number' | 'none'; number?: number; title?: string; children: ReactNode; slate?: boolean }) {
  return (
    <div className="iso-item">
      {marker === 'dot' && <span className="iso-item__dot" aria-hidden="true" />}
      {marker === 'number' && (
        <span className={cx('iso-item__n', slate && 'iso-item__n--slate')} aria-hidden="true">
          {number}
        </span>
      )}
      <p>
        {title && <strong className="iso-item__title">{title}</strong>}
        {children}
      </p>
    </div>
  )
}
