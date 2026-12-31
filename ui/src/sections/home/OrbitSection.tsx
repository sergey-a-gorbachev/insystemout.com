import { Orbit } from '@/features/orbit/Orbit'
import type { BlockProps } from '../registry'

export function OrbitSection({ block }: BlockProps<'orbit'>) {
  return <Orbit title={block.title} text={block.text} filters={block.filters} products={block.products} />
}
