'use client'
import { useState } from 'react'
import { useSite } from '@/i18n/SiteProvider'
import { Item } from '@/ui/List'
import { Section } from '@/ui/Section'
import { Tab } from '@/ui/Tab'
import { Table } from '@/ui/Table'
import { TextLink } from '@/ui/TextLink'
import type { BlockProps } from '../registry'
import s from './misc.module.css'

export function SizeChart({ block }: BlockProps<'sizes'>) {
  const { t } = useSite()
  const [current, setCurrent] = useState(0)
  return (
    <>
      <Section tone="steel" small>
        <div className="iso-head">
          <h1 className="iso-h1">{block.title}</h1>
          <p className="iso-lead" style={{ maxWidth: '40ch' }}>
            {block.text}
          </p>
        </div>
      </Section>
      <Section small className={s.sizes}>
        <div className={s.tabs} role="group" aria-label={t.sizes.audience}>
          {block.tables.map((table, i) => (
            <Tab key={table.label} on={i === current} onClick={() => setCurrent(i)}>
              {table.label}
            </Tab>
          ))}
        </div>
        {block.tables.map((table, i) => (
          <div key={table.label} hidden={i !== current}>
            <Table label={`${block.title}: ${table.label}`} columns={table.columns} rows={table.rows} />
          </div>
        ))}
      </Section>
      <Section tone="ink">
        <h2 className="iso-h2">{block.how.title}</h2>
        <div className={s.how}>
          {block.how.items.map((x, i) => (
            <Item key={x.title} marker="number" number={i + 1} title={x.title} slate>
              {x.text}
            </Item>
          ))}
        </div>
        {block.how.help && (
          <p className="iso-lead" style={{ marginTop: 'var(--space-10)' }}>
            {block.how.help.text}{' '}
            <TextLink lime href={block.how.help.link.href}>
              {block.how.help.link.label}
            </TextLink>
          </p>
        )}
      </Section>
    </>
  )
}
