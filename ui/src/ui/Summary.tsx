import type { ReactNode } from 'react'
import { Photo, type PhotoImage } from './Photo'

type Row = { label: string; value: ReactNode }

/** Итог заказа. Суммы приходят готовыми, компонент ничего не считает. */
export function SumList({ rows, total }: { rows: Row[]; total: Row }) {
  return (
    <dl className="iso-sum">
      {rows.map((r) => (
        <div key={r.label}>
          <dt>{r.label}</dt>
          <dd>{r.value}</dd>
        </div>
      ))}
      <div className="is-total">
        <dt className="iso-title">{total.label}</dt>
        <dd className="iso-price">{total.value}</dd>
      </div>
    </dl>
  )
}

/** Короткая строка вещи: в итоге заказа и в кабинете */
export function SmallLine({ image, name, text, price }: { image: PhotoImage; name: string; text: string; price: string }) {
  return (
    <div className="iso-line iso-line--s">
      <Photo image={image} sizes="64px" className="iso-photo iso-line__photo" />
      <div>
        <div className="iso-label">{name}</div>
        <div className="iso-small iso-muted">{text}</div>
      </div>
      <div className="iso-line__price">{price}</div>
    </div>
  )
}
