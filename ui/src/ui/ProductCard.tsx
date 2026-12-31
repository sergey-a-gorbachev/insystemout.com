import type { ReactNode } from 'react'
import { cx } from './cx'
import { Rare, type RareLevel } from './Rare'
import { SmartLink } from './SmartLink'

type Props = { href: string; name: string; text: string; price: string; level?: { code: RareLevel; label: string }; out?: boolean; children: ReactNode; onClick?: (e: React.MouseEvent) => void }

/** Карточка товара. Фото передаём внутрь: одно или листающиеся. */
export function ProductCard({ href, name, text, price, level, out, children, onClick }: Props) {
  return (
    <SmartLink className={cx('iso-product', out && 'is-out')} href={href} onClick={onClick}>
      {children}
      <span className="iso-product__row">
        <span className="iso-subtitle">{name}</span>
        <span className="iso-product__price">{price}</span>
      </span>
      <span className="iso-product__sub">{text}</span>
      {level && (
        <span className="iso-product__level">
          <Rare level={level.code} />
          {level.label}
        </span>
      )}
    </SmartLink>
  )
}
