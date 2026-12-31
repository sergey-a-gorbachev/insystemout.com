import NextImage from 'next/image'
import type { CSSProperties } from 'react'

export type PhotoImage = { src: string; width: number; height: number; alt: string }
type Props = { image: PhotoImage; sizes: string; className?: string; style?: CSSProperties; first?: boolean; backdrop?: boolean }

/**
 * Фото: AVIF или WebP нужной ширины, место занято заранее.
 * first — главное фото экрана. backdrop — фон первого экрана, грузится сразу с низким приоритетом.
 */
export function Photo({ image, sizes, className, style, first, backdrop }: Props) {
  return (
    <NextImage
      src={image.src}
      width={image.width}
      height={image.height}
      alt={image.alt}
      sizes={sizes}
      className={className}
      style={style}
      draggable={false}
      quality={backdrop ? 45 : first ? 60 : 75}
      preload={first}
      loading={first ? undefined : backdrop ? 'eager' : 'lazy'}
      fetchPriority={first ? 'high' : backdrop ? 'low' : undefined}
    />
  )
}
