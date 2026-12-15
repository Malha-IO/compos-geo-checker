// Reads a sitemap or a sitemap index: <loc> of each entry and its xhtml:link alternates.

import { atributos, decodificar } from './html.mjs'

export function lerSitemap(xml) {
  const texto = xml.replace(/<!--[\s\S]*?-->/g, '')
  if (/<sitemapindex\b/i.test(texto)) {
    const filhos = [...texto.matchAll(/<sitemap\b[^>]*>([\s\S]*?)<\/sitemap>/gi)]
      .map(([, corpo]) => corpo.match(/<loc>\s*([\s\S]*?)\s*<\/loc>/i)?.[1])
      .filter(Boolean)
      .map(decodificar)
    return { indice: true, filhos, urls: [] }
  }
  const urls = []
  for (const [, corpo] of texto.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/gi)) {
    const loc = corpo.match(/<loc>\s*([\s\S]*?)\s*<\/loc>/i)?.[1]
    if (!loc) continue
    const alternates = []
    for (const [tag] of corpo.matchAll(/<(?:[\w-]+:)?link\b[^>]*>/gi)) {
      const attr = atributos(tag)
      if ((attr.rel ?? '').toLowerCase() === 'alternate' && attr.hreflang) alternates.push({ hreflang: attr.hreflang.toLowerCase(), href: attr.href ?? '' })
    }
    urls.push({ loc: decodificar(loc), alternates })
  }
  return { indice: false, filhos: [], urls }
}
