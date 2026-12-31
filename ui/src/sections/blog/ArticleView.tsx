import type { Article, ArticleSection } from '@/api/types'
import { path, type SiteCode } from '@/config/sites'
import { dictionaries } from '@/i18n'
import { formatDate } from '@/i18n/format'
import { ArticleCard } from '@/ui/ArticleCard'
import { ButtonLink } from '@/ui/Button'
import { cx } from '@/ui/cx'
import { Photo } from '@/ui/Photo'
import { Bar } from '@/ui/Scale'
import { Section } from '@/ui/Section'
import { SmartLink } from '@/ui/SmartLink'
import { TextLink } from '@/ui/TextLink'
import s from './blog.module.css'

type Part = ArticleSection['body'][number]

function Body({ part, lead }: { part: Part; lead: boolean }) {
  switch (part.type) {
    case 'text':
      return <p className={lead ? 'iso-lead' : 'iso-body-l'}>{part.text}</p>
    case 'quote':
      return <p className={cx(s.quote, 'iso-title iso-notch')}>{part.text}</p>
    case 'scale':
      return part.items.map((x) => (
        <div key={x.name} className={s.block}>
          <div className={s.pair}>
            <h3 className="iso-subtitle">{x.name}</h3>
            <b className="iso-subtitle iso-nowrap">{x.value}</b>
          </div>
          <Bar from={x.from} to={x.to} />
          <p className="iso-body-l">{x.text}</p>
        </div>
      ))
    case 'layers':
      return part.items.map((x) => (
        <div key={x.no} className={s.lay}>
          <div className={cx(s.r, 'iso-price')}>{x.no}</div>
          <div className={s.m}>
            <h3 className="iso-subtitle">{x.name}</h3>
            <p>{x.material}</p>
          </div>
          <div>
            <span className="iso-small iso-muted">{part.labels.job}</span>
            <p>{x.job}</p>
          </div>
          <div>
            <span className="iso-small iso-muted">{part.labels.city}</span>
            <p>{x.city}</p>
          </div>
        </div>
      ))
    case 'steps':
      return (
        <ol className={s.steps}>
          {part.items.map((x, i) => (
            <li key={x.name}>
              <b className="iso-item__n" aria-hidden="true">
                {i + 1}
              </b>
              <div>
                <h3 className="iso-subtitle">{x.name}</h3>
                <p className="iso-body-l">{x.text}</p>
              </div>
            </li>
          ))}
        </ol>
      )
    case 'questions':
      return part.items.map((x) => (
        <div key={x.name} className={s.question}>
          <h3 className="iso-subtitle">{x.name}</h3>
          <p className="iso-body-l">{x.text}</p>
        </div>
      ))
  }
}

export function ArticleView({ article, site }: { article: Article; site: SiteCode }) {
  const t = dictionaries[site].blog
  const contents = article.sections.filter((x) => x.short)
  return (
    <>
      <div className={cx(s.ah, 'iso-on-dark')}>
        <div className={s.ah__text}>
          <nav className="iso-subnav" aria-label={t.category} style={{ margin: 0, color: 'var(--lime)' }}>
            {article.nav.map((link) => (
              <SmartLink key={link.href} href={link.href}>
                {link.label}
              </SmartLink>
            ))}
          </nav>
          <h1 className="iso-h1">{article.title}</h1>
          <p className="iso-lead iso-muted" style={{ marginTop: 'var(--space-6)', maxWidth: '42ch' }}>
            {article.lead}
          </p>
          {article.date && (
            <time className="iso-muted" dateTime={article.date} style={{ marginTop: 'var(--space-5)' }}>
              {formatDate(site, article.date)}
            </time>
          )}
        </div>
        <Photo image={article.image} sizes="(max-width: 1000px) 100vw, 46vw" style={{ objectPosition: article.focus }} first />
      </div>
      {article.sections.length > 0 && (
        <article className={cx('iso-split', s.article)}>
          <nav className={cx(s.toc, 'iso-split__side iso-notch')} aria-label={t.contents}>
            <div className="iso-subtitle">{t.inArticle}</div>
            {contents.map((x) => (
              <a key={x.id} href={`#${x.id}`}>
                {x.short}
              </a>
            ))}
          </nav>
          <div>
            {article.sections.map((section, i) => (
              <section key={section.id} id={section.id} className={s.sec}>
                {section.title && <h2 className="iso-h3">{section.title}</h2>}
                {section.body.map((part, n) => (
                  <Body key={n} part={part} lead={i === 0} />
                ))}
              </section>
            ))}
            <ButtonLink href={article.action.href}>{article.action.label}</ButtonLink>
          </div>
        </article>
      )}
      {article.more.length > 0 && (
        <Section tone="steel" small>
          <div className="iso-section__head">
            <h2 className="iso-h2">{t.others}</h2>
            <TextLink href={path(site, '/blog/')}>{t.all}</TextLink>
          </div>
          <div className="iso-article-grid">
            {article.more.map((post) => (
              <ArticleCard key={post.href} {...post} span={2} />
            ))}
          </div>
        </Section>
      )}
    </>
  )
}
