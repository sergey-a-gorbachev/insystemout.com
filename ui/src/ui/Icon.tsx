const paths = {
  account: ['M12 3h3l2 2v4l-2 2H9L7 9V5l2-2zM4 21v-4l3-3h10l3 3v4'],
  arrow: ['M4 12h15M13 6l6 6-6 6'],
  cart: ['M2 4h4l3 12h10l3-9H7.2', 'M9 20h2M17 20h2'],
  close: ['M5 5l14 14M19 5L5 19'],
  down: ['M5 9l7 7 7-7'],
  filter: ['M3 7h9M18 7h3M3 17h3M12 17h9M15 4v6M9 14v6'],
  left: ['M15 4l-8 8 8 8'],
  lock: ['M5 11h14v10H5zM8 11V7l2-3h4l2 3v4'],
  menu: ['M3 6h18M3 12h18M3 18h12'],
  minus: ['M4 12h16'],
  plus: ['M4 12h16M12 4v16'],
  right: ['M9 4l8 8-8 8'],
  search: ['M10.5 4a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM15.5 15.5L21 21'],
  up: ['M5 15l7-7 7 7'],
} as const
export type IconName = keyof typeof paths

/** Значок. Всегда декоративный: смысл несёт подпись рядом или aria-label кнопки. */
export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      {paths[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}

const care = {
  'dry-clean': ['M18 6h20l12 12v20L38 50H18L6 38V18z', 'M23 40V17h8l4 4v5l-4 4h-8'],
  'no-wash': ['M5 16l6 30h34l6-30M7 24c8-6 12 5 21 0s13 5 21 0M8 6l40 46M48 6L8 52'],
  iron: ['M5 44c0-14 8-20 20-20h18L40 12H18M43 24l7 20H5', 'M26 34h6'],
  warning: ['M28 5l24 44H4z', 'M28 20v14M28 39v4'],
} as const

/** Крупный знак ухода 56 px */
export function CareIcon({ name }: { name: keyof typeof care }) {
  return (
    <svg aria-hidden="true" width="56" height="56" viewBox="0 0 56 56" fill="none" stroke="var(--lime)" strokeWidth="2.6">
      {care[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}
