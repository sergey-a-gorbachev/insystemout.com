import type { Urls } from '@/api/types'
import { languages, absolute } from './metadata'

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const xml = (body: string) => `<?xml version="1.0" encoding="UTF-8"?>\n${body}`

/** Карта одной версии: только страницы для поиска, с датами и парами в других версиях */
export const sitemapXml = (urls: Urls) =>
  xml(
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls
      .filter((u) => u.index)
      .map(
        (u) =>
          `<url><loc>${escape(absolute(u.href))}</loc><lastmod>${u.updatedAt}</lastmod>${Object.entries(languages(u.alternates))
            .map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${escape(href)}"/>`)
            .join('')}</url>`,
      )
      .join('')}</urlset>`,
  )

export const sitemapIndexXml = (files: string[]) => xml(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${files.map((f) => `<sitemap><loc>${absolute(f)}</loc></sitemap>`).join('')}</sitemapindex>`)

export const xmlResponse = (body: string) => new Response(body, { headers: { 'content-type': 'application/xml; charset=utf-8' } })
