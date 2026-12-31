import { vars } from './vars'

const MIN = -10
const MAX = 30
/** Место на шкале в процентах */
const place = (t: number) => ((t - MIN) / (MAX - MIN)) * 100
export const degrees = (t: number) => (t > 0 ? `+${t}` : t < 0 ? `\u2212${-t}` : '0')

/** Шкала температуры от −10 до +30. label читает диктор вместо картинки. */
export function Thermo({ from, to, label }: { from: number; to: number; label: string }) {
  return (
    <div role="img" aria-label={label} {...vars({ '--from': place(from), '--to': place(to) })}>
      <div className="iso-thermo">
        <div className="iso-thermo__fill" />
      </div>
      <div className="iso-thermo__marks iso-label">
        <span className="is-first">{degrees(MIN)}</span>
        <span className="is-from">{degrees(from)}</span>
        <span className="is-to">{degrees(to)}</span>
        <span className="is-last">{degrees(MAX)}</span>
      </div>
    </div>
  )
}

/** Полоса диапазона, from и to в процентах. Значение написано рядом текстом. */
export function Bar({ from, to }: { from: number; to: number }) {
  return (
    <div className="iso-scale" aria-hidden="true">
      <div className="iso-scale__fill" {...vars({ '--from': from, '--to': to })} />
    </div>
  )
}
