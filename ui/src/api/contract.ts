/**
 * Контракт API: единственное описание данных, общее для сайта и Битрикса.
 * Типы выводятся из схем, openapi.json создаёт `npm run contract`.
 */
import { z } from 'zod'

/* ---------- общее ---------- */
export const Money = z.object({ amount: z.number(), currency: z.enum(['RUB', 'USD']) })
export const Image = z.object({ src: z.string(), width: z.number(), height: z.number(), alt: z.string(), /** Мелкая вещь в середине кадра, а не в полный рост */ small: z.boolean().optional() })
export const Link = z.object({ label: z.string(), href: z.string() })
/** Адреса той же страницы в других версиях сайта. Версии без пары здесь нет. */
export const Alternates = z.partialRecord(z.enum(['ru', 'en']), z.string())
export const Meta = z.object({
  title: z.string(),
  description: z.string(),
  image: z.string().optional(),
  index: z.boolean().default(true),
})
export const ApiError = z.object({ code: z.string(), field: z.string().optional(), message: z.string() })

export const Level = z.object({ code: z.enum(['base', 'rare', 'epic', 'collab', 'legend']), label: z.string() })
export const StockStatus = z.enum(['in_stock', 'preorder', 'made_to_order', 'out'])

/* ---------- версия сайта ---------- */
export const Site = z.object({
  code: z.enum(['ru', 'en']),
  /** Для Organization в JSON-LD и подвала */
  brand: z.object({ name: z.string(), description: z.string(), sameAs: z.array(z.string()) }),
  menu: z.array(Link),
  account: z.array(Link),
  footer: z.object({ columns: z.array(z.object({ title: z.string(), links: z.array(Link) })), social: z.array(Link), extra: z.array(Link) }),
  consent: z.object({ text: z.string(), link: Link.optional() }),
})

/* ---------- товары ---------- */
export const ProductCard = z.object({
  id: z.string(),
  href: z.string(),
  name: z.string(),
  version: z.string(),
  type: z.string(),
  method: z.string(),
  level: Level,
  status: StockStatus,
  price: Money.nullable(),
  images: z.array(Image).min(1),
})

export const Size = z.object({ label: z.string(), available: z.boolean() })
export const Variant = ProductCard.extend({
  sizes: z.array(Size),
  statusLabel: z.string(),
  /** Условия персонального заказа: если есть, перед корзиной нужно согласие */
  rules: z.object({ title: z.string(), lead: z.string(), items: z.array(z.string()), link: Link }).optional(),
})

/* ---------- блоки страниц ---------- */
const Fact = z.object({ name: z.string(), value: z.string() })
const Teaser = z.object({ href: z.string(), title: z.string(), text: z.string(), category: z.string(), image: Image, focus: z.string() })
const TextItem = z.object({ title: z.string().optional(), text: z.string(), marker: z.enum(['none', 'dot', 'number']).default('none') })

const Head = z.object({ title: z.string(), nav: z.array(Link.extend({ current: z.boolean() })) })

export const Block = z.discriminatedUnion('type', [
  /* главная */
  z.object({ type: z.literal('hero'), title: z.string(), text: z.string(), action: Link, links: z.array(Link), background: Image, products: z.array(ProductCard) }),
  z.object({
    type: z.literal('categories'),
    title: z.string(),
    groups: z.array(z.object({ label: z.string(), items: z.array(Link.extend({ image: Image.optional() })) })),
  }),
  z.object({
    type: z.literal('orbit'),
    title: z.string(),
    text: z.string(),
    filters: z.array(z.object({ label: z.string(), method: z.string().optional() })),
    products: z.array(ProductCard),
  }),
  z.object({ type: z.literal('methods'), title: z.string(), items: z.array(z.object({ name: z.string(), text: z.string(), href: z.string(), image: Image })) }),
  z.object({
    type: z.literal('rarity'),
    title: z.string(),
    text: z.string(),
    link: Link,
    levels: z.array(z.object({ level: Level, text: z.string(), products: z.array(ProductCard) })),
  }),
  z.object({ type: z.literal('blog'), title: z.string(), link: Link, lead: Teaser, items: z.array(Teaser) }),
  z.object({ type: z.literal('about'), title: z.string(), items: z.array(z.object({ title: z.string(), text: z.string(), link: Link.optional() })) }),
  /* товар */
  z.object({
    type: z.literal('layers'),
    title: z.string(),
    items: z.array(z.object({ name: z.string(), text: z.string(), value: z.string(), image: Image })),
  }),
  z.object({ type: z.literal('temperature'), text: z.string(), from: z.number(), to: z.number() }),
  z.object({
    type: z.literal('cut'),
    title: z.string(),
    text: z.string(),
    states: z.array(z.object({ label: z.string(), image: Image })),
    details: z.array(z.object({ title: z.string(), text: z.string(), image: Image })),
    notes: z.array(z.string()),
  }),
  z.object({ type: z.literal('parts'), title: z.string(), image: Image, items: z.array(z.object({ name: z.string(), text: z.string(), x: z.number(), y: z.number() })) }),
  z.object({ type: z.literal('fabric'), title: z.string(), texts: z.array(z.string()), facts: z.array(Fact) }),
  z.object({
    type: z.literal('summary'),
    care: z.array(z.object({ icon: z.enum(['no-wash', 'dry-clean', 'iron', 'warning']).optional(), text: z.string() })),
    print: z.array(z.string()),
    facts: z.array(Fact),
  }),
  /* справка и документы */
  z.object({ type: z.literal('pageHead'), ...Head.shape, text: z.string().optional() }),
  z.object({ type: z.literal('facts'), label: z.string(), items: z.array(z.object({ name: z.string(), value: z.string(), text: z.string(), href: z.string().optional(), links: z.array(Link).optional() })) }),
  z.object({
    type: z.literal('questions'),
    /** Заголовок страницы: поиск стоит в нём */
    head: Head,
    /** Подпись поля поиска. all — подпись пункта «все темы», без неё сразу открыта первая тема */
    search: z.object({ label: z.string(), placeholder: z.string() }),
    all: z.string().optional(),
    topics: z.array(z.object({ code: z.string(), title: z.string(), items: z.array(z.object({ question: z.string(), answer: z.array(TextItem) })) })),
    aside: z.array(Fact.extend({ href: z.string().optional() })).optional(),
    note: z.object({ code: z.string(), title: z.string(), text: z.string(), action: Link }).optional(),
  }),
  z.object({
    type: z.literal('topics'),
    /** Короткие пункты без номеров: строки стоят плотнее */
    dense: z.boolean().optional(),
    topics: z.array(
      z.object({
        code: z.string(),
        title: z.string(),
        lead: z.string(),
        action: Link,
        rows: z.array(
          z.object({
            title: z.string(),
            text: z.string().optional(),
            items: z.array(TextItem),
            scale: z.array(z.object({ name: z.string(), value: z.string(), from: z.number(), to: z.number() })),
            note: z.string().optional(),
          }),
        ),
      }),
    ),
  }),
  z.object({ type: z.literal('note'), title: z.string(), text: z.string(), action: Link }),
  z.object({ type: z.literal('ask'), title: z.string(), items: z.array(z.object({ name: z.string(), text: z.string(), href: z.string() })) }),
  /** Форма отказа от договора. Есть только в версиях, где её требует закон */
  z.object({ type: z.literal('withdrawal'), title: z.string(), text: z.string(), next: z.object({ title: z.string(), items: z.array(z.string()) }) }),
  z.object({
    type: z.literal('sizes'),
    title: z.string(),
    text: z.string(),
    tables: z.array(z.object({ label: z.string(), columns: z.array(z.string()), rows: z.array(z.array(z.string())), notes: z.array(z.string()) })),
    how: z.object({ title: z.string(), items: z.array(z.object({ title: z.string(), text: z.string() })), help: z.object({ text: z.string(), link: Link }).optional() }),
  }),
])

export const Page = z.object({ code: z.string(), href: z.string(), meta: Meta, alternates: Alternates, blocks: z.array(Block), updatedAt: z.string() })

/* ---------- каталог ---------- */
export const FacetKey = z.enum(['size', 'gender', 'type', 'method', 'level'])
export const Facet = z.object({
  key: FacetKey,
  title: z.string(),
  values: z.array(z.object({ value: z.string(), label: z.string(), count: z.number(), level: Level.shape.code.optional() })),
})
export const Catalog = z.object({
  title: z.string(),
  lead: z.string().optional(),
  href: z.string(),
  crumbs: z.array(Link),
  meta: Meta,
  alternates: Alternates,
  items: z.array(ProductCard),
  total: z.number(),
  facets: z.array(Facet),
  categories: z.array(z.object({ label: z.string(), items: z.array(Link.extend({ image: Image, current: z.boolean() })) })),
  empty: z.object({ text: z.string(), action: Link }),
})

export const Product = z.object({
  /** Код в метке кеша: product:{id} */
  id: z.string(),
  name: z.string(),
  lead: z.string(),
  note: z.string().optional(),
  crumbs: z.array(Link),
  current: Variant,
  variants: z.array(Variant),
  hero: z.enum(['stage', 'gallery']),
  stage: z.object({ background: Image, figure: Image, swatch: Image }).optional(),
  sizeChart: Link,
  blocks: z.array(Block),
  meta: Meta,
  alternates: Alternates,
  updatedAt: z.string(),
})

/* ---------- блог ---------- */
export const ArticleSection = z.object({
  id: z.string(),
  title: z.string().optional(),
  short: z.string().optional(),
  body: z.array(
    z.discriminatedUnion('type', [
      z.object({ type: z.literal('text'), text: z.string() }),
      z.object({ type: z.literal('quote'), text: z.string() }),
      z.object({ type: z.literal('scale'), items: z.array(z.object({ name: z.string(), value: z.string(), from: z.number(), to: z.number(), text: z.string() })) }),
      z.object({ type: z.literal('layers'), labels: z.object({ job: z.string(), city: z.string() }), items: z.array(z.object({ no: z.string(), name: z.string(), material: z.string(), job: z.string(), city: z.string() })) }),
      z.object({ type: z.literal('steps'), items: z.array(z.object({ name: z.string(), text: z.string() })) }),
      z.object({ type: z.literal('questions'), items: z.array(z.object({ name: z.string(), text: z.string() })) }),
    ]),
  ),
})
export const Blog = z.object({
  title: z.string(),
  lead: z.string(),
  meta: Meta,
  alternates: Alternates,
  categories: z.array(Link.extend({ count: z.number(), current: z.boolean() })),
  items: z.array(Teaser),
})
export const Article = z.object({
  title: z.string(),
  lead: z.string(),
  href: z.string(),
  date: z.string().optional(),
  image: Image,
  focus: z.string(),
  nav: z.array(Link),
  sections: z.array(ArticleSection),
  action: Link,
  more: z.array(Teaser),
  meta: Meta,
  alternates: Alternates,
  updatedAt: z.string(),
})

/** Все адреса версии: для сборки, карты сайта и прогрева после сброса кеша */
export const Urls = z.array(
  z.object({
    href: z.string(),
    kind: z.enum(['page', 'catalog', 'product', 'blog', 'article']),
    tags: z.array(z.string()),
    updatedAt: z.string(),
    index: z.boolean(),
    alternates: Alternates,
  }),
)

/* ---------- покупатель и корзина ---------- */
export const Me = z.object({ user: z.object({ name: z.string(), email: z.string() }).nullable(), cartCount: z.number() })

export const CartItem = z.object({
  id: z.string(),
  href: z.string(),
  name: z.string(),
  version: z.string(),
  size: z.string(),
  level: Level,
  status: z.string(),
  qty: z.number(),
  max: z.number(),
  sum: Money,
  image: Image,
})
export const Cart = z.object({
  items: z.array(CartItem),
  count: z.number(),
  goods: Money,
  code: z.object({ value: z.string(), discount: Money }).nullable(),
  total: Money,
  note: z.string().optional(),
  returns: z.string().optional(),
})
export const CartAdd = z.object({ variantId: z.string(), size: z.string(), qty: z.number().int().min(1).max(9).default(1), rulesAccepted: z.boolean().default(false) })
export const CartPatch = z.object({ id: z.string(), qty: z.number().int().min(0).max(9) })

/* ---------- оформление ---------- */
export const FormField = z.object({
  name: z.string(),
  label: z.string(),
  type: z.enum(['text', 'email', 'tel']).default('text'),
  autocomplete: z.string(),
  width: z.enum(['full', 'half', 'third']).default('full'),
  required: z.boolean().default(true),
  hint: z.string().optional(),
})
const Choice = z.object({ code: z.string(), title: z.string(), text: z.string() })
export const CheckoutOptions = z.object({
  country: z.string(),
  countries: z.array(z.object({ code: z.string(), label: z.string() })),
  contacts: z.array(FormField),
  deliveries: z.array(Choice.extend({ price: Money, fields: z.array(FormField) })),
  delivery: z.string(),
  deliveryNote: z.string().optional(),
  express: z.array(z.string()),
  payments: z.array(Choice),
  paymentNote: z.string().optional(),
  /** Текст согласия собран из кусков: строка или ссылка на документ */
  consents: z.array(z.object({ code: z.string(), parts: z.array(z.union([z.string(), Link])), error: z.string() })),
  submit: z.string(),
  totals: z.object({ goods: Money, discount: Money.optional(), delivery: Money, total: Money }),
})
export const OrderCreate = z.object({
  country: z.string(),
  delivery: z.string(),
  payment: z.string(),
  fields: z.record(z.string(), z.string()),
  comment: z.string().default(''),
  /** Позвонить, чтобы подтвердить заказ */
  call: z.boolean().default(false),
  consents: z.array(z.string()),
})
export const Order = z.object({
  id: z.string(),
  createdAt: z.string(),
  payment: z.enum(['paid', 'pending', 'failed', 'unpaid']),
  status: z.object({ label: z.string(), tone: z.enum(['now', 'bad', 'plain']) }),
  steps: z.array(z.object({ label: z.string(), state: z.enum(['done', 'now', 'next']) })),
  tips: z.array(z.string()),
  items: z.array(CartItem),
  delivery: z.object({ title: z.string(), price: Money, track: z.string().optional() }),
  total: Money,
  /** Куда идти, чтобы оплатить. Есть только у неоплаченного заказа */
  payUrl: z.string().optional(),
  withdrawal: Link.optional(),
})
/** Следующий шаг оплаты. redirect — на страницу банка, embedded — форма внутри сайта (Stripe) */
export const PaymentStep = z.discriminatedUnion('type', [
  z.object({ type: z.literal('redirect'), url: z.string() }),
  z.object({ type: z.literal('embedded'), provider: z.literal('stripe'), clientSecret: z.string() }),
])
export const OrderCreated = z.object({ orderId: z.string(), next: PaymentStep })

/* ---------- кабинет ---------- */
export const Profile = z.object({ name: z.string(), nick: z.string(), email: z.email(), phone: z.string(), address: z.string(), news: z.boolean() })
export const Account = z.object({
  user: Profile,
  level: z.object({ label: z.string(), exp: z.number(), next: z.number() }),
  active: z.object({ count: z.number(), text: z.string() }),
})
export const Appeals = z.object({
  topics: z.array(z.object({ code: z.string(), label: z.string() })),
  items: z.array(z.object({ id: z.string(), topic: z.string(), orderId: z.string().optional(), message: z.string(), date: z.string(), status: z.object({ label: z.string(), tone: z.enum(['now', 'plain']) }) })),
})
export const AppealCreate = z.object({ topic: z.string().min(1), orderId: z.string().default(''), message: z.string().min(1) })
export const Login = z.object({ email: z.email(), password: z.string().min(1) })
export const Register = z.object({ name: z.string().min(1), email: z.email(), password: z.string().min(8), consent: z.literal(true), news: z.boolean().default(false) })
export const Reset = z.object({ email: z.email() })
export const WithdrawalCreate = z.object({ name: z.string().min(1), orderId: z.string().min(1), email: z.email(), items: z.string().default('') })
export const WithdrawalDone = z.object({ receivedAt: z.string(), email: z.string() })
export const StockAlertCreate = z.object({ variantId: z.string(), size: z.string(), email: z.email() })
export const Ok = z.object({ ok: z.literal(true) })

/* ---------- маршруты: что принимает и что отдаёт каждый адрес ---------- */
export const routes = {
  'GET /site': { response: Site },
  'GET /urls': { response: Urls },
  'GET /pages/{code}': { response: Page },
  'GET /catalog': { response: Catalog },
  'GET /products/{code}': { response: Product },
  'GET /articles': { response: Blog },
  'GET /articles/{code}': { response: Article },
  'GET /me': { response: Me },
  'GET /cart': { response: Cart },
  'POST /cart/items': { body: CartAdd, response: Cart },
  'PATCH /cart/items': { body: CartPatch, response: Cart },
  'POST /cart/code': { body: z.object({ code: z.string() }), response: Cart },
  'GET /checkout/options': { response: CheckoutOptions },
  'POST /orders': { body: OrderCreate, response: OrderCreated },
  'GET /orders': { response: z.array(Order) },
  'GET /orders/{id}': { response: Order },
  'GET /account': { response: Account },
  'PATCH /account': { body: Profile, response: Account },
  'GET /appeals': { response: Appeals },
  'POST /appeals': { body: AppealCreate, response: Appeals },
  'POST /auth/login': { body: Login, response: Me },
  'POST /auth/register': { body: Register, response: Me },
  'POST /auth/reset': { body: Reset, response: Ok },
  'POST /auth/logout': { response: Ok },
  'POST /withdrawals': { body: WithdrawalCreate, response: WithdrawalDone },
  'POST /stock-alerts': { body: StockAlertCreate, response: Ok },
} as const satisfies Record<string, { body?: z.ZodType; response: z.ZodType }>
