import type { ReactNode } from 'react'

/** Пункт списка: точка, номер или простой абзац */
export function Item({ marker = 'dot', number, title, children, slate }: { marker?: 'dot' | 'number' | 'none'; number?: number; title?: string; children: ReactNode; slate?: boolean }) {
  return (
    <div className="iso-item">
      {marker === 'dot' && <span className="iso-item__dot" aria-hidden="true" />}
      {marker === 'number' && (
        <span className="iso-item__n" aria-hidden="true" style={slate ? { background: 'var(--slate)' } : undefined}>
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
