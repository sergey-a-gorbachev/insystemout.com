export type RareLevel = 'base' | 'rare' | 'epic' | 'collab' | 'legend'

/** Метка редкости. Цвет подсказывает, название уровня всегда написано рядом. */
export function Rare({ level }: { level: RareLevel }) {
  return <span className="iso-rare" aria-hidden="true" style={{ background: `var(--rare-${level})` }} />
}
