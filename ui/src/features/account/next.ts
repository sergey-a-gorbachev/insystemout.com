/** Куда вернуться после входа. Чужой адрес не принимаем. */
export function safeNext(value: string | null, fallback: string) {
  return value && /^\/(?![/\\])/.test(value) ? value : fallback
}
