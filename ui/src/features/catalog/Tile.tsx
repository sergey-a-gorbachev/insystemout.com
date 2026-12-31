'use client'
import { useRef, useState } from 'react'
import type { ProductCard as Product } from '@/api/types'
import { useSite } from '@/i18n/SiteProvider'
import { tile } from '@/lib/product'
import { Photo } from '@/ui/Photo'
import { ProductCard } from '@/ui/ProductCard'
import s from './catalog.module.css'

const SIZES = '(max-width: 640px) 46vw, (max-width: 1000px) 31vw, 300px'

/**
 * Карточка в каталоге. Мышь: слева второе фото, справа третье, как на прежнем сайте.
 * Палец: фото листаются жестом. Остальные фото грузим, только когда до них дошли.
 */
export function Tile({ product, first }: { product: Product; first?: boolean }) {
  const { site, t } = useSite()
  const [shown, setShown] = useState(0)
  const [ready, setReady] = useState(false)
  const touch = useRef({ x: 0, at: 0, swiped: false })
  const images = ready ? product.images : product.images.slice(0, 1)
  const n = product.images.length

  return (
    <ProductCard
      {...tile(product, site, t)}
      text={`${product.type}, ${product.version}`}
      level={product.level}
      onClick={(e) => {
        if (touch.current.swiped) e.preventDefault()
        touch.current.swiped = false
      }}
    >
      <div
        className="iso-product__shots iso-photo"
        onMouseMove={(e) => {
          if (Date.now() - touch.current.at < 900) return
          setReady(true)
          const box = e.currentTarget.getBoundingClientRect()
          setShown(n < 3 ? n - 1 : e.clientX - box.left < box.width / 2 ? 1 : 2)
        }}
        onMouseLeave={() => setShown(0)}
        onTouchStart={(e) => {
          touch.current = { x: e.touches[0]?.clientX ?? 0, at: Date.now(), swiped: false }
          setReady(true)
        }}
        onTouchEnd={(e) => {
          const shift = (e.changedTouches[0]?.clientX ?? 0) - touch.current.x
          touch.current.at = Date.now()
          if (Math.abs(shift) < 28) return
          touch.current.swiped = true
          setShown((i) => (i + (shift < 0 ? 1 : n - 1)) % n)
        }}
      >
        {images.map((image, i) => (
          <Photo key={image.src} image={image} sizes={SIZES} first={first && i === 0} className={i === shown ? undefined : s.off} />
        ))}
        {n > 1 && (
          <span className="iso-product__bars" aria-hidden="true">
            {product.images.map((image, i) => (
              <span key={image.src} className={i === shown ? 'is-on' : ''} />
            ))}
          </span>
        )}
      </div>
    </ProductCard>
  )
}
