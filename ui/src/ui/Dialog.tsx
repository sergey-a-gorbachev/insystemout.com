'use client'
import { useEffect, useId, useRef, type ReactNode } from 'react'

/** Окно поверх страницы. Фокус внутри, Escape и возврат фокуса обеспечивает сам браузер. */
export function Dialog({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])
  return (
    <dialog ref={ref} className="iso-dialog" aria-labelledby={id} onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <h2 className="iso-h3" id={id}>
        {title}
      </h2>
      {children}
    </dialog>
  )
}
