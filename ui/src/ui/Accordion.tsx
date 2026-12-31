import { useId, type ReactNode } from 'react'

type Props = { title: ReactNode; open: boolean; onToggle: () => void; children: ReactNode }

/** Раскрывающаяся строка. Ответ всегда есть в HTML, закрытый только скрыт: его видят поиск и ИИ-агенты. */
export function Accordion({ title, open, onToggle, children }: Props) {
  const id = useId()
  return (
    <div className="iso-acc">
      <h3>
        <button className="iso-acc__btn" type="button" aria-expanded={open} aria-controls={id} onClick={onToggle}>
          <span>{title}</span>
          <AccordionMark open={open} />
        </button>
      </h3>
      <div className="iso-acc__body" id={id} hidden={!open}>
        {children}
      </div>
    </div>
  )
}

export function AccordionMark({ open }: { open: boolean }) {
  return (
    <span className="iso-acc__mark" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d={open ? 'M2 9h14' : 'M2 9h14M9 2v14'} />
      </svg>
    </span>
  )
}
