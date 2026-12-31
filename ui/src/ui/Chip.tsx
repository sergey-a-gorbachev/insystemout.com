import type { ComponentProps } from 'react'
import { Icon } from './Icon'

/** Значение фильтра, можно выбрать несколько */
export function Chip({ on, ...props }: ComponentProps<'button'> & { on: boolean }) {
  return <button type="button" className="iso-chip" aria-pressed={on} {...props} />
}
/** Выбранный фильтр с крестиком. label — что произойдёт: «Убрать фильтр Эпический» */
export function Tag({ label, children, ...props }: ComponentProps<'button'> & { label: string }) {
  return (
    <button type="button" className="iso-tag" aria-label={label} {...props}>
      {children}
      <Icon name="close" size={14} />
    </button>
  )
}
