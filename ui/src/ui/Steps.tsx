import { cx } from './cx'

export type Step = { label: string; state: 'done' | 'now' | 'next' }

/** Ход заказа */
export function Steps({ steps }: { steps: Step[] }) {
  return (
    <ol className="iso-steps iso-steps--col">
      {steps.map((s) => (
        <li key={s.label} className={cx(s.state === 'done' && 'is-done', s.state === 'now' && 'is-now')} aria-current={s.state === 'now' ? 'step' : undefined}>
          {s.label}
        </li>
      ))}
    </ol>
  )
}
export function Status({ label, tone }: { label: string; tone: 'now' | 'bad' | 'plain' }) {
  return <span className={cx('iso-status', tone !== 'plain' && `iso-status--${tone}`)}>{label}</span>
}
