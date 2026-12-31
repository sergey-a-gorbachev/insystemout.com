/** Собирает className из строк, пропуская пустые */
export const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ')
