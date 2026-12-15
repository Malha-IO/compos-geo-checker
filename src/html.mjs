// Reads the <link> and <meta> tags that matter for indexing, without a full HTML parser.
// Comments, <script>, <style> and <template> bodies are removed first so their text is never read as tags.

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'" }

export function decodificar(texto) {
  return texto.replace(/&(amp|lt|gt|quot|apos|#39);/g, (_, nome) => ENTIDADES[nome])
}

export function atributos(tag) {
  const resultado = {}
  const corpo = tag.replace(/^<\s*[\w:-]+/, '').replace(/\/?>$/, '')
  for (const [, nome, duplas, simples, livre] of corpo.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    const chave = nome.toLowerCase()
    if (!(chave in resultado)) resultado[chave] = decodificar(duplas ?? simples ?? livre ?? '')
  }
  return resultado
}

function limpar(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|template)\b[\s\S]*?<\/\1\s*>/gi, '')
}

export function lerHead(html) {
  const texto = limpar(html)
  const canonicals = []
  const alternates = []
  let noindex = false
  for (const [tag] of texto.matchAll(/<link\b[^>]*>/gi)) {
    const attr = atributos(tag)
    const rel = (attr.rel ?? '').toLowerCase().split(/\s+/).filter(Boolean)
    if (rel.includes('canonical')) canonicals.push(attr.href ?? '')
    if (rel.includes('alternate') && attr.hreflang) alternates.push({ hreflang: attr.hreflang.toLowerCase(), href: attr.href ?? '' })
  }
  for (const [tag] of texto.matchAll(/<meta\b[^>]*>/gi)) {
    const attr = atributos(tag)
    if ((attr.name ?? '').toLowerCase() === 'robots' && /(^|[\s,])noindex([\s,]|$)/i.test(attr.content ?? '')) noindex = true
  }
  return { canonicals, alternates, noindex }
}
