import type { CSSProperties } from 'react'

/**
 * Числа из данных для CSS: <span className="…" {...vars({ '--from': 37.5 })} />.
 * Компонент передаёт только значение, а что с ним делать, решает файл стилей. Атрибут style в компонентах запрещает линтер.
 */
export const vars = (values: Record<`--${string}`, string | number>) => ({ style: values as CSSProperties })
