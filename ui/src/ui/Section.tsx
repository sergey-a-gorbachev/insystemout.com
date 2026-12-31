import type { ComponentProps } from 'react'
import { cx } from './cx'

type Props = ComponentProps<'section'> & { tone?: 'lime' | 'steel' | 'ink' | 'deep'; small?: boolean }

/** Полоса страницы. Соседние полосы должны отличаться фоном. */
export function Section({ tone, small, className, ...props }: Props) {
  return <section className={cx('iso-section', tone && `iso-section--${tone}`, small && 'iso-section--s', className)} {...props} />
}
