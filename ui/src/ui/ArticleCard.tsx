import { cx } from './cx'
import { Photo, type PhotoImage } from './Photo'
import { SmartLink } from './SmartLink'

type Props = { href: string; title: string; text?: string; category?: string; image: PhotoImage; focus: string; look?: 'card' | 'lead' | 'row' | 'ink'; className?: string; span?: number; first?: boolean }
const sizes = { card: '(max-width: 640px) 40vw, 480px', lead: '(max-width: 1000px) 100vw, 60vw', row: '240px', ink: '(max-width: 860px) 100vw, 58vw' }

/** Карточка статьи: обычная, главная в рубрике, строкой, на чёрном */
export function ArticleCard({ href, title, text, category, image, focus, look = 'card', className, span, first }: Props) {
  const Title = look === 'lead' ? 'h2' : 'h3'
  return (
    <SmartLink className={cx('iso-article', look !== 'card' && `iso-article--${look}`, className)} href={href} style={span ? { gridColumn: `span ${span}` } : undefined}>
      <span className="iso-article__photo">
        <Photo image={image} sizes={sizes[look]} style={{ objectPosition: focus }} first={first} />
      </span>
      <span className="iso-article__text">
        <Title className={look === 'lead' ? 'iso-h3' : look === 'ink' || (span ?? 0) > 2 ? 'iso-title' : 'iso-subtitle'}>{title}</Title>
        {text && look !== 'row' && <span className={cx(look === 'lead' ? 'iso-body-l iso-muted' : 'iso-article__ex', look === 'ink' && 'iso-muted')}>{text}</span>}
        {category && <span className="iso-article__cat">{category}</span>}
      </span>
    </SmartLink>
  )
}
