'use client'
import { useRef, useState } from 'react'
import { IconButton } from './IconButton'
import { Photo, type PhotoImage } from './Photo'
import { vars } from './vars'

type Labels = { all: string; label: string; photo: string; prev: string; next: string }

/** Галерея товара: миниатюры, стрелки, клавиши и жест на телефоне */
export function Gallery({ images, labels }: { images: PhotoImage[]; labels: Labels }) {
  const [index, setIndex] = useState(0)
  const startX = useRef(0)
  const go = (step: number) => setIndex((i) => (i + step + images.length) % images.length)
  return (
    <div className="iso-gallery">
      <div className="iso-gallery__thumbs" role="group" aria-label={labels.all}>
        {images.map((image, i) => (
          <button key={image.src} className="iso-thumb" type="button" aria-pressed={i === index} aria-label={labels.photo.replace('{n}', String(i + 1))} onClick={() => setIndex(i)}>
            <Photo image={{ ...image, alt: '' }} sizes="92px" />
          </button>
        ))}
      </div>
      <div
        className="iso-gallery__main"
        role="group"
        aria-label={labels.label}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') go(-1)
          if (e.key === 'ArrowRight') go(1)
        }}
        onTouchStart={(e) => (startX.current = e.touches[0]?.clientX ?? 0)}
        onTouchEnd={(e) => {
          const shift = (e.changedTouches[0]?.clientX ?? 0) - startX.current
          if (Math.abs(shift) > 40) go(shift < 0 ? 1 : -1)
        }}
      >
        <div className="iso-gallery__frame">
          <div className="iso-gallery__track" {...vars({ '--index': index })}>
            {images.map((image, i) => (
              <Photo key={image.src} image={image} sizes="(max-width: 860px) 92vw, 600px" first={i === 0} />
            ))}
          </div>
        </div>
        <div className="iso-gallery__nav">
          <IconButton icon="left" label={labels.prev} onClick={() => go(-1)} />
          <span className="iso-label" aria-live="polite">
            {index + 1} / {images.length}
          </span>
          <IconButton icon="right" label={labels.next} onClick={() => go(1)} />
        </div>
      </div>
    </div>
  )
}
