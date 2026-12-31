'use client'
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { layout, nearest, rotationTo, snap, TURN } from './geometry'

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Вращение кольца: перетаскивание, шаг, выбор вещи. n — сколько вещей на кольце. */
export function useOrbit(n: number) {
  const root = useRef<HTMLElement>(null)
  const [width, setWidth] = useState(1440)
  const [rotation, setRotation] = useState(0)
  const now = useRef(0)
  const target = useRef(0)
  const frame = useRef(0)
  const dragged = useRef(false)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const observer = new ResizeObserver(() => el.clientWidth && setWidth(el.clientWidth))
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame.current)
    }
  }, [])

  const put = useCallback((value: number) => {
    now.current = value
    setRotation(value)
  }, [])

  const spin = useCallback(
    (to: number) => {
      target.current = to
      cancelAnimationFrame(frame.current)
      if (calm()) return put(to)
      const tick = () => {
        const rest = target.current - now.current
        if (Math.abs(rest) < 0.002) return put(target.current)
        put(now.current + rest * 0.13)
        frame.current = requestAnimationFrame(tick)
      }
      frame.current = requestAnimationFrame(tick)
    },
    [put],
  )

  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.button) return
    cancelAnimationFrame(frame.current)
    const start = { x: e.clientX, rotation: now.current }
    dragged.current = false
    const move = (event: PointerEvent) => {
      const shift = event.clientX - start.x
      if (Math.abs(shift) > 6) dragged.current = true
      if (dragged.current) put(start.rotation + shift / (width * (width < 860 ? 0.4 : 0.27)))
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      spin(snap(now.current, n))
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  return {
    root,
    layout: layout(width),
    rotation,
    selected: nearest(rotation, n),
    onPointerDown,
    step: (direction: 1 | -1) => spin(snap(target.current, n) - (direction * TURN) / n),
    /** Клик после перетаскивания не выбирает вещь, нажатие с клавиатуры (detail = 0) — всегда */
    select: (index: number, detail: number) => {
      if (!dragged.current || !detail) spin(rotationTo(index, n, now.current))
    },
    /** После смены фильтра кольцо докручивается на место */
    restart: () => {
      put(calm() ? 0 : 1.6)
      spin(0)
    },
  }
}
