'use client'
import { useState, type ReactNode } from 'react'
import { useSite } from '@/i18n/SiteProvider'
import { Accordion } from '@/ui/Accordion'
import { Alert } from '@/ui/Alert'
import { ArticleCard } from '@/ui/ArticleCard'
import { Button, ButtonLink } from '@/ui/Button'
import { Check, Pick } from '@/ui/Check'
import { Chip, Tag } from '@/ui/Chip'
import { Crumbs } from '@/ui/Crumbs'
import { Dialog } from '@/ui/Dialog'
import { SelectField, TextArea, TextField } from '@/ui/Field'
import { Gallery } from '@/ui/Gallery'
import { Icon } from '@/ui/Icon'
import { IconButton } from '@/ui/IconButton'
import { InfoCard } from '@/ui/InfoCard'
import { Item } from '@/ui/List'
import { Photo } from '@/ui/Photo'
import { ProductCard } from '@/ui/ProductCard'
import { Qty } from '@/ui/Qty'
import { Rare } from '@/ui/Rare'
import { Bar, Thermo } from '@/ui/Scale'
import { Section } from '@/ui/Section'
import { SizePicker } from '@/ui/SizePicker'
import { SpecList } from '@/ui/Spec'
import { Status, Steps } from '@/ui/Steps'
import { SmallLine, SumList } from '@/ui/Summary'
import { Tab } from '@/ui/Tab'
import { Table } from '@/ui/Table'
import { TextButton, TextLink } from '@/ui/TextLink'
import s from './kit.module.css'

const photo = (n: number) => ({ src: `/media/nemeus-1-0-${n}.webp`, width: 940, height: 1167, alt: `Нереус 1.0, фото ${n}` })
const levels = ['base', 'rare', 'epic', 'collab', 'legend'] as const

function Sample({ name, tone, children }: { name: string; tone?: 'lime' | 'steel' | 'ink' | 'deep'; children: ReactNode }) {
  return (
    <Section tone={tone} small aria-label={name}>
      <h2 className="iso-subtitle">{name}</h2>
      <div className={s.row}>{children}</div>
    </Section>
  )
}

/** Все компоненты и состояния на одной странице: для проверки вида и доступности */
export function Kit() {
  const { t } = useSite()
  const [tab, setTab] = useState(0)
  const [size, setSize] = useState('M')
  const [open, setOpen] = useState(true)
  const [qty, setQty] = useState(1)
  const [dialog, setDialog] = useState(false)
  return (
    <>
      <Section tone="steel" small>
        <Crumbs label={t.crumbs} links={[{ label: 'InSystemOut', href: '/' }]}>
          Компоненты
        </Crumbs>
        <h1 className="iso-h1">Компоненты</h1>
      </Section>
      <Sample name="Button">
        <Button>Открыть метод</Button>
        <Button size="m">Войти</Button>
        <Button disabled>Недоступно</Button>
        <Button busy>Отправляем</Button>
        <ButtonLink href="/catalog/">В каталог</ButtonLink>
      </Sample>
      <Sample name="Button primary, SizePicker" tone="ink">
        <Button variant="primary">Заказать M</Button>
        <SizePicker label="Размер" value={size} onChange={setSize} sizes={['S', 'M', 'L', 'XL'].map((label) => ({ label, available: label !== 'XL' }))} />
        <TextLink lime href="/sizes/">
          Как выбрать размер
        </TextLink>
      </Sample>
      <Sample name="IconButton, Link, Icon">
        <IconButton icon="left" label="Назад" />
        <IconButton icon="right" label="Вперёд" />
        <TextLink href="/blog/">Все статьи</TextLink>
        <TextButton>Сбросить все</TextButton>
        <Icon name="lock" />
      </Sample>
      <Sample name="Tab">
        {['Все записи', 'Материалы'].map((x, i) => (
          <Tab key={x} on={i === tab} count={18 - i * 11} onClick={() => setTab(i)}>
            {x}
          </Tab>
        ))}
      </Sample>
      <Sample name="Chip, Tag, Rare">
        <Chip on={false}>Пальто</Chip>
        <Chip on>
          <Rare level="epic" />
          Эпический
        </Chip>
        <Chip on={false} disabled>
          Чокер
        </Chip>
        <Tag label="Убрать фильтр Эпический">Эпический</Tag>
        {levels.map((level) => (
          <Rare key={level} level={level} />
        ))}
      </Sample>
      <Sample name="Field, Check, Pick">
        <form className="iso-form" style={{ flex: '1 1 100%', maxWidth: 720 }}>
          <TextField label="Имя и фамилия" name="kit-name" />
          <TextField label="Электронная почта" name="kit-email" width="half" error="Проверьте адрес почты" defaultValue="name@mail" />
          <TextField label="Телефон" name="kit-phone" width="half" note="Нужен курьерской службе" />
          <SelectField label="Тема" options={[{ code: 'a', label: 'Оплата' }]} />
          <TextArea label="Сообщение" name="kit-text" />
          <div>
            <Check defaultChecked>Присылайте новости о дропах</Check>
            <Check error="Нужно ваше согласие">Принимаю условия оферты</Check>
          </div>
          <div className="iso-stack">
            <Pick name="kit-way" title="Пункт выдачи СДЭК" text="3–15 дней" end="300 ₽" defaultChecked />
            <Pick name="kit-way" title="Курьер СДЭК" text="3–15 дней, до двери" end="490 ₽" />
          </div>
        </form>
      </Sample>
      <Sample name="Accordion, Item">
        <div style={{ flex: 1 }}>
          <Accordion title="Что такое InSystemOut?" open={open} onToggle={() => setOpen(!open)}>
            <Item marker="none">Российский бренд технологичной одежды.</Item>
          </Accordion>
          <Item>Банковские карты</Item>
          <Item marker="number" number={1}>
            Добавьте вещи в корзину
          </Item>
        </div>
      </Sample>
      <Sample name="Thermo, Bar" tone="steel">
        <div style={{ flex: '1 1 100%' }}>
          <Thermo from={5} to={18} label="От +5 до +18" />
          <Bar from={10} to={33} />
        </div>
      </Sample>
      <Sample name="InfoCard" tone="lime">
        <InfoCard name="Доставка по России" value="от 300 ₽" big>
          СДЭК до двери или в пункт выдачи
        </InfoCard>
        <InfoCard name="Поддержка" value="insystemout@yandex.ru" href="mailto:insystemout@yandex.ru" />
      </Sample>
      <Sample name="Spec" tone="deep">
        <div style={{ flex: '0 1 480px' }}>
          <SpecList items={[{ name: 'Метод', value: 'Киберфлекс' }, { name: 'Уровень', value: 'Эпический' }]} />
        </div>
      </Sample>
      <Sample name="ProductCard, ArticleCard">
        <div className={s.card}>
          <ProductCard href="/catalog/cyberflex/nemeus/nemeus-1-0/" name="Нереус 1.0" text="Пальто, чёрный" price="57 970 ₽" level={{ code: 'epic', label: 'Эпический' }}>
            <Photo image={photo(1)} sizes="260px" className="iso-photo" />
          </ProductCard>
        </div>
        <div className={s.card}>
          <ProductCard out href="/catalog/cyberflex/nemeus/nemeus-1-0-moon-dust/" name="Нереус 1.0" text="Пальто, лунная пыль" price="Нет в наличии">
            <Photo image={photo(2)} sizes="260px" className="iso-photo" />
          </ProductCard>
        </div>
        <div className={s.card}>
          <ArticleCard href="/blog/" title="Ткань CORDURA" text="Как за ней ухаживать." category="Материалы" image={photo(3)} focus="50% 20%" />
        </div>
      </Sample>
      <Sample name="Gallery" tone="steel">
        <Gallery images={[photo(1), photo(2), photo(3)]} labels={t.gallery} />
      </Sample>
      <Sample name="Qty, SmallLine, SumList">
        <Qty value={qty} max={9} labels={{ group: 'Количество', less: 'Меньше', more: 'Больше' }} onChange={setQty} />
        <aside className="iso-panel" style={{ flex: '0 1 440px' }}>
          <SmallLine image={photo(1)} name="Нереус 1.0" text="Чёрный, M" price="37 490 ₽" />
          <SumList rows={[{ label: 'Доставка', value: '300 ₽' }]} total={{ label: 'Итого', value: '37 790 ₽' }} />
        </aside>
      </Sample>
      <Sample name="Alert, Status, Steps">
        <div style={{ flex: '1 1 100%', display: 'grid', gap: 12 }}>
          <Alert>Киллар 1.0 убрали из корзины</Alert>
          <Alert tone="ok">Обращение отправлено</Alert>
          <Alert tone="error">Заполните отмеченные поля</Alert>
          <Steps steps={['Принят', 'Оплачен', 'Собираем', 'Отправлен'].map((label, i) => ({ label, state: i < 2 ? 'done' : i === 2 ? 'now' : 'next' }))} />
        </div>
        <Status label="Ждёт оплаты" tone="bad" />
        <Status label="Отправлен" tone="now" />
        <Status label="Получен" tone="plain" />
      </Sample>
      <Sample name="Table, Dialog">
        <div style={{ flex: '1 1 100%' }}>
          <Table label="Размеры" columns={['Размер', 'Грудь', 'Талия']} rows={[['S', '93', '79'], ['M', '99', '85']]} />
        </div>
        <Button size="m" onClick={() => setDialog(true)}>
          Открыть окно
        </Button>
        <Dialog title="Персональный заказ" open={dialog} onClose={() => setDialog(false)}>
          <p style={{ margin: '16px 0 24px' }}>Вещь сошьём под вас.</p>
          <Button size="m" onClick={() => setDialog(false)}>
            Закрыть
          </Button>
        </Dialog>
      </Sample>
    </>
  )
}
