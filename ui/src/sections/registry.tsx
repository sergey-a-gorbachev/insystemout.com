import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'
import type { Block, BlockOf } from '@/api/types'
import type { SiteCode } from '@/config/sites'
import { Ask, Facts, Note, PageHead } from './codex/parts'
import { About } from './home/About'
import { BlogRow } from './home/BlogRow'
import { Categories } from './home/Categories'
import { Hero } from './home/Hero'
import { Methods } from './home/Methods'
import { OrbitSection } from './home/OrbitSection'
import { Rarity } from './home/Rarity'
import { Cut } from './product/Cut'
import { Fabric, Summary, Temperature } from './product/details'
import { Layers } from './product/Layers'
import { Parts } from './product/Parts'

/** Блоки справки не нужны на главной и у товара, поэтому их код грузится отдельно. HTML готов сразу. */
const Questions = dynamic(() => import('./codex/Questions').then((m) => m.Questions))
const Topics = dynamic(() => import('./codex/Topics').then((m) => m.Topics))
const SizeChart = dynamic(() => import('./misc/SizeChart').then((m) => m.SizeChart))
const WithdrawalForm = dynamic<BlockProps<'withdrawal'>>(() => import('@/features/withdrawal/WithdrawalForm').then((m) => m.WithdrawalForm))

export type BlockProps<T extends Block['type']> = { block: BlockOf<T>; site: SiteCode }

/** Тип блока из API → компонент. Новый блок добавляем схемой в contract.ts и строкой здесь. */
const registry: { [T in Block['type']]: ComponentType<BlockProps<T>> } = {
  hero: Hero,
  categories: Categories,
  orbit: OrbitSection,
  methods: Methods,
  rarity: Rarity,
  blog: BlogRow,
  about: About,
  layers: Layers,
  temperature: Temperature,
  cut: Cut,
  parts: Parts,
  fabric: Fabric,
  summary: Summary,
  pageHead: PageHead,
  facts: Facts,
  questions: Questions,
  topics: Topics,
  note: Note,
  ask: Ask,
  sizes: SizeChart,
  withdrawal: WithdrawalForm,
}

export function Blocks({ blocks, site }: { blocks: Block[]; site: SiteCode }) {
  return blocks.map((block, i) => {
    const Component = registry[block.type] as ComponentType<{ block: Block; site: SiteCode }>
    return <Component key={`${block.type}-${i}`} block={block} site={site} />
  })
}
