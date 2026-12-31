'use client'
import { Fragment, useState } from 'react'
import { useSite } from '@/i18n/SiteProvider'
import { filterTopics } from '@/lib/search'
import { useHashTopic } from '@/lib/useHashTopic'
import { Accordion } from '@/ui/Accordion'
import { Button } from '@/ui/Button'
import { cx } from '@/ui/cx'
import { TextField } from '@/ui/Field'
import { Icon } from '@/ui/Icon'
import { Item } from '@/ui/List'
import { Tab } from '@/ui/Tab'
import { TextLink } from '@/ui/TextLink'
import type { BlockProps } from '../registry'
import s from './codex.module.css'
import { CodexHead, NoteBody } from './frame'

const ALL = -1

/** Вопросы и документы: поиск в заголовке, темы слева, раскрывающиеся ответы */
export function Questions({ block }: BlockProps<'questions'>) {
  const { t } = useSite()
  const first = block.all ? ALL : 0
  const [topic, setTopic] = useState(first)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<Record<string, boolean>>({ '0.0': true })
  useHashTopic(block.topics.map((x) => x.code), setTopic)

  const found = filterTopics(block.topics, query)
  const choose = (index: number) => {
    setTopic(index)
    setQuery('')
  }
  const total = block.topics.reduce((n, x) => n + x.items.length, 0)

  return (
    <>
      <CodexHead {...block.head} label={t.codex.nav}>
        <TextField label={block.search.label} placeholder={block.search.placeholder} type="search" value={query} onChange={(e) => setQuery(e.target.value)} icon={<Icon name="search" />} />
      </CodexHead>
      <div className="iso-split">
        <div className="iso-split__side" role="group" aria-label={t.codex.topics}>
          {block.all && (
            <Tab wide on={!query && topic === ALL} count={total} onClick={() => choose(ALL)}>
              {block.all}
            </Tab>
          )}
          {block.topics.map((x, i) => (
            <Tab key={x.code} wide on={!query && topic === i} count={block.all ? x.items.length : undefined} onClick={() => choose(i)}>
              {x.title}
            </Tab>
          ))}
          {block.aside && (
            <dl className={cx(s.legal, 'iso-notch')}>
              {block.aside.map((x, i) => (
                <Fragment key={x.name}>
                  <dt className={i ? undefined : 'iso-subtitle'}>{x.name}</dt>
                  <dd>
                    {x.href ? (
                      <TextLink lime href={x.href}>
                        {x.value}
                      </TextLink>
                    ) : (
                      x.value
                    )}
                  </dd>
                </Fragment>
              ))}
            </dl>
          )}
        </div>
        <div>
          {block.topics.map((x, i) => {
            const items = query ? (found.find((f) => f.code === x.code)?.items ?? []) : x.items
            return (
              <section key={x.code} className="iso-group" hidden={query ? !items.length : topic !== ALL && topic !== i}>
                <h2 className="iso-group__title iso-h3">{x.title}</h2>
                {items.map((item) => {
                  const id = `${i}.${x.items.indexOf(item)}`
                  return (
                    <Accordion key={id} title={item.question} open={Boolean(open[id])} onToggle={() => setOpen({ ...open, [id]: !open[id] })}>
                      <div className={s.answer}>
                        {item.answer.map((a, n) => (
                          <Item key={n} marker={a.marker} title={a.title}>
                            {a.text}
                          </Item>
                        ))}
                      </div>
                    </Accordion>
                  )
                })}
              </section>
            )
          })}
          {query && !found.length && (
            <div role="status" style={{ padding: 'var(--space-2) 0 var(--space-10)' }}>
              <p className="iso-title" style={{ marginBottom: 'var(--space-4)' }}>
                {t.codex.empty}
              </p>
              <Button size="m" onClick={() => choose(first)}>
                {t.codex.reset}
              </Button>
            </div>
          )}
          {block.note && (
            <div id={block.note.code} className={cx(s.gate, 'iso-note')}>
              <NoteBody {...block.note} />
            </div>
          )}
        </div>
      </div>
    </>
  )
}
