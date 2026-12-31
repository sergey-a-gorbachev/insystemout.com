export type RareLevel = 'base' | 'rare' | 'epic' | 'collab' | 'legend'

/** Уровни на главной и в Орбите: одинаковые во всех версиях сайта, как в игре */
export const rareNames: Record<RareLevel, string> = { base: 'Base', rare: 'Rare', epic: 'Epic', collab: 'Collab', legend: 'Legend' }

/** Метка редкости. Цвет подсказывает, название уровня всегда написано рядом. */
export function Rare({ level }: { level: RareLevel }) {
  return <span className="iso-rare" aria-hidden="true" style={{ background: `var(--rare-${level})` }} />
}
