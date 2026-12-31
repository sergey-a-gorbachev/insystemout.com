/** Только типы: файл не попадает в скрипты браузера, схемы Zod остаются на сервере. */
import type { z } from 'zod'
import type * as C from './contract'

export type Money = z.infer<typeof C.Money>
export type Image = z.infer<typeof C.Image>
export type Link = z.infer<typeof C.Link>
export type Alternates = z.infer<typeof C.Alternates>
export type Meta = z.infer<typeof C.Meta>
export type Level = z.infer<typeof C.Level>
export type Site = z.infer<typeof C.Site>
export type ProductCard = z.infer<typeof C.ProductCard>
export type Variant = z.infer<typeof C.Variant>
export type Block = z.infer<typeof C.Block>
export type BlockOf<T extends Block['type']> = Extract<Block, { type: T }>
export type Page = z.infer<typeof C.Page>
export type FacetKey = z.infer<typeof C.FacetKey>
export type Facet = z.infer<typeof C.Facet>
export type Catalog = z.infer<typeof C.Catalog>
export type Product = z.infer<typeof C.Product>
export type Blog = z.infer<typeof C.Blog>
export type Article = z.infer<typeof C.Article>
export type ArticleSection = z.infer<typeof C.ArticleSection>
export type Urls = z.infer<typeof C.Urls>
export type Me = z.infer<typeof C.Me>
export type Cart = z.infer<typeof C.Cart>
export type CartItem = z.infer<typeof C.CartItem>
export type FormField = z.infer<typeof C.FormField>
export type CheckoutOptions = z.infer<typeof C.CheckoutOptions>
export type Order = z.infer<typeof C.Order>
export type OrderCreated = z.infer<typeof C.OrderCreated>
export type Account = z.infer<typeof C.Account>
export type Appeals = z.infer<typeof C.Appeals>
export type WithdrawalDone = z.infer<typeof C.WithdrawalDone>
export type ApiErrorBody = z.infer<typeof C.ApiError>
