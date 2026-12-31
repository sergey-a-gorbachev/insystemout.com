import { createHmac, timingSafeEqual } from 'node:crypto'

/** Подпись запроса от Битрикса: HMAC-SHA256 тела общим ключом, в hex */
export const sign = (body: string, secret: string) => createHmac('sha256', secret).update(body).digest('hex')
export function verify(body: string, signature: string | null, secret: string | undefined) {
  if (!secret || !signature) return false
  const [given, expected] = [Buffer.from(signature), Buffer.from(sign(body, secret))]
  return given.length === expected.length && timingSafeEqual(given, expected)
}
