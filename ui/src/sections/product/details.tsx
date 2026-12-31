import { dictionaries } from '@/i18n'
import { fill } from '@/i18n/format'
import { CareIcon } from '@/ui/Icon'
import { cx } from '@/ui/cx'
import { InfoCard } from '@/ui/InfoCard'
import { degrees, Thermo } from '@/ui/Scale'
import { Section } from '@/ui/Section'
import { SpecList } from '@/ui/Spec'
import type { BlockProps } from '../registry'
import s from './product.module.css'

export function Temperature({ block, site }: BlockProps<'temperature'>) {
  const { from, to, text } = block
  return (
    <Section tone="steel">
      <div className="iso-section__head">
        <h2 className="iso-display iso-nowrap">
          {degrees(from)}…{degrees(to)} °C
        </h2>
        <p className="iso-lead" style={{ maxWidth: '30ch' }}>
          {text}
        </p>
      </div>
      <Thermo from={from} to={to} label={fill(dictionaries[site].product.thermo, { from, to })} />
    </Section>
  )
}

export function Fabric({ block }: BlockProps<'fabric'>) {
  return (
    <Section tone="lime">
      <h2 className="iso-h2">{block.title}</h2>
      <div className={`${s.fabric} iso-lead`}>
        {block.texts.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </div>
      <div className={s.hw}>
        {block.facts.map((fact) => (
          <InfoCard key={fact.name} value={fact.value} big>
            {fact.name}
          </InfoCard>
        ))}
      </div>
    </Section>
  )
}

/** Уход, графика и сводка. Пустые части не показываем: характеристики не придумываем. */
export function Summary({ block, site }: BlockProps<'summary'>) {
  const t = dictionaries[site].product
  const icons = block.care.some((x) => x.icon)
  return (
    <Section tone="deep" className={cx(s.summary, !icons && s['summary--text'])}>
      {block.care.length > 0 && (
        <div>
          <h2 className="iso-h3">{t.care}</h2>
          <div className={icons ? s.care : s.careText}>
            {block.care.map((x) => (
              <div key={x.text}>
                {x.icon && <CareIcon name={x.icon} />}
                <p>{x.text}</p>
              </div>
            ))}
          </div>
          {block.print.length > 0 && (
            <>
              <h2 className="iso-h3">{t.print}</h2>
              <div className={s.careText}>
                {block.print.map((x) => (
                  <p key={x}>{x}</p>
                ))}
              </div>
            </>
          )}
        </div>
      )}
      <div>
        <h2 className="iso-h3">{t.summary}</h2>
        <SpecList items={block.facts} />
      </div>
    </Section>
  )
}
