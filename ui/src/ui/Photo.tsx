import NextImage from 'next/image'
import { cx } from './cx'
import { vars } from './vars'

export type PhotoImage = { src: string; width: number; height: number; alt: string }
type Props = { image: PhotoImage; sizes: string; className?: string; focus?: string; first?: boolean; backdrop?: boolean }

/**
 * Фото: AVIF или WebP нужной ширины, место занято заранее.
 * focus — какая точка фото видна всегда, например «50% 20%».
 * first — главное фото экрана. backdrop — фон первого экрана, грузится сразу с низким приоритетом.
 */
export function Photo({ image, sizes, className, focus, first, backdrop }: Props) {
  return (
    <NextImage
      src={image.src}
      width={image.width}
      height={image.height}
      alt={image.alt}
      sizes={sizes}
      className={cx(className, focus && 'iso-focus')}
      {...(focus && vars({ '--at': focus }))}
      draggable={false}
      quality={backdrop ? 45 : first ? 60 : 75}
      preload={first}
      loading={first ? undefined : backdrop ? 'eager' : 'lazy'}
      fetchPriority={first ? 'high' : backdrop ? 'low' : undefined}
    />
  )
}
