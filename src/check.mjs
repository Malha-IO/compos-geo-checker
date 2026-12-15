// Runs every rule over the build folder of a static site and returns one list of findings.

import { existsSync, lstatSync, readFileSync, readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { lerHead } from './html.mjs'
import { ROBOS, ROBOS_REVISADOS_EM, lerRobots, podeLer } from './robots.mjs'
import { lerSitemap } from './sitemap.mjs'

export class UsoInvalido extends Error {}

function origemDe(site) {
  let url
  try {
    url = new URL(site)
  } catch {
    throw new UsoInvalido(`--site inválido: ${site}`)
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new UsoInvalido(`--site precisa começar com http:// ou https://: ${site}`)
  return url.origin
}

// Lists regular files under the folder. Symbolic links are skipped, so nothing outside the folder is read.
function listar(pasta) {
  const arquivos = []
  const visitar = (dir) => {
    for (const item of readdirSync(dir, { withFileTypes: true })) {
      const caminho = join(dir, item.name)
      if (item.isSymbolicLink()) continue
      if (item.isDirectory()) visitar(caminho)
      else if (item.isFile()) arquivos.push(relative(pasta, caminho).split(sep).join('/'))
    }
  }
  visitar(pasta)
  return arquivos
}

function normalizar(href) {
  try {
    const url = new URL(href)
    url.hash = ''
    return url.href
  } catch {
    return null
  }
}

export function check(pasta, { site, strictBots = false } = {}) {
  if (!site) throw new UsoInvalido('falta --site, por exemplo --site https://exemplo.com')
  const origem = origemDe(site)
  if (!pasta || !existsSync(pasta) || !lstatSync(pasta).isDirectory()) throw new UsoInvalido(`pasta não encontrada: ${pasta}`)

  const arquivos = listar(pasta)
  const existentes = new Set(arquivos)
  const ler = (rel) => readFileSync(join(pasta, rel), 'utf8')
  const achados = []
  const achar = (nivel, regra, arquivo, mensagem) => achados.push({ nivel, regra, arquivo, mensagem })

  // Maps a URL of this origin to the file that serves it, or null.
  const arquivoDa = (href) => {
    let url
    try {
      url = new URL(href)
    } catch {
      return null
    }
    if (url.origin !== origem) return null
    let caminho
    try {
      caminho = decodeURIComponent(url.pathname).replace(/^\/+/, '')
    } catch {
      return null
    }
    const candidatos = caminho === '' || caminho.endsWith('/')
      ? [`${caminho}index.html`]
      : [caminho, `${caminho}.html`, `${caminho}/index.html`]
    return candidatos.find((candidato) => existentes.has(candidato)) ?? null
  }

  // robots.txt
  let robots = { grupos: [], sitemaps: [] }
  if (existentes.has('robots.txt')) robots = lerRobots(ler('robots.txt'))
  else achar('aviso', 'robots-ausente', 'robots.txt', 'robots.txt não encontrado; todos os robôs podem ler o site')
  const robos = ROBOS.map((robo) => ({ ...robo, ...podeLer(robots, robo.nome, '/') }))
  for (const robo of robos) {
    if (!robo.permitido) achar(strictBots ? 'erro' : 'aviso', 'robo-bloqueado', 'robots.txt', `${robo.nome} (${robo.tipo}) não pode ler / (${robo.regra})`)
  }

  // Sitemap: the first Sitemap line of this origin with a local file, otherwise /sitemap.xml.
  const sitemaps = []
  const declarado = robots.sitemaps.map(arquivoDa).find(Boolean)
  const raiz = declarado ?? (existentes.has('sitemap.xml') ? 'sitemap.xml' : null)
  const entradas = []
  if (!raiz) {
    achar('erro', 'sitemap-ausente', 'sitemap.xml', 'sitemap não encontrado na pasta nem no robots.txt')
  } else {
    const fila = [raiz]
    const vistos = new Set()
    while (fila.length) {
      const rel = fila.shift()
      if (vistos.has(rel)) continue
      vistos.add(rel)
      sitemaps.push(rel)
      const lido = lerSitemap(ler(rel))
      for (const filho of lido.filhos) {
        const local = arquivoDa(filho)
        if (local) fila.push(local)
        else achar('erro', 'sitemap-filho-ausente', rel, `sitemap filho sem arquivo nesta origem: ${filho}`)
      }
      if (!lido.indice && !lido.urls.length) achar('erro', 'sitemap-vazio', rel, 'sitemap sem nenhuma entrada <url> com <loc> completa')
      for (const url of lido.urls) entradas.push({ ...url, arquivo: rel })
    }
  }
  const porLoc = new Map(entradas.map((entrada) => [normalizar(entrada.loc), entrada]))
  for (const entrada of entradas) {
    let origemLoc = null
    try {
      origemLoc = new URL(entrada.loc).origin
    } catch {}
    if (origemLoc !== origem) {
      achar('erro', 'sitemap-outra-origem', entrada.arquivo, `<loc> fora de ${origem}: ${entrada.loc}`)
      continue
    }
    if (!arquivoDa(entrada.loc)) achar('erro', 'sitemap-sem-arquivo', entrada.arquivo, `<loc> sem arquivo na pasta: ${entrada.loc}`)
    const proprio = normalizar(entrada.loc)
    for (const alt of entrada.alternates) {
      const alvo = normalizar(alt.href)
      if (!alvo || alvo === proprio || alt.hreflang === 'x-default') continue
      const outra = porLoc.get(alvo)
      if (!outra) {
        achar('erro', 'sitemap-alternativa-fora', entrada.arquivo, `${entrada.loc} aponta ${alt.hreflang} para ${alt.href}, que não está no sitemap`)
        continue
      }
      if (!outra.alternates.some((volta) => volta.hreflang !== 'x-default' && normalizar(volta.href) === proprio)) {
        achar('erro', 'sitemap-sem-reciprocidade', entrada.arquivo, `${alt.href} não aponta de volta para ${entrada.loc}`)
      }
      const autodeclarado = outra.alternates.find((volta) => normalizar(volta.href) === alvo && volta.hreflang !== 'x-default')
      if (autodeclarado && autodeclarado.hreflang !== alt.hreflang) {
        achar('erro', 'sitemap-idioma-divergente', entrada.arquivo, `${alt.href} é ${alt.hreflang} em ${entrada.loc}, mas se declara ${autodeclarado.hreflang}`)
      }
    }
  }

  // HTML pages
  const paginas = arquivos.filter((rel) => rel.endsWith('.html'))
  const heads = new Map(paginas.map((rel) => [rel, lerHead(ler(rel))]))
  for (const [rel, head] of heads) {
    if (head.noindex) achar('info', 'noindex', rel, 'página com noindex')
    if (!head.canonicals.length) achar('aviso', 'canonical-ausente', rel, 'sem link canonical')
    if (head.canonicals.length > 1) achar('erro', 'canonical-repetido', rel, `${head.canonicals.length} links canonical`)
    for (const href of head.canonicals) {
      if (!/^https?:\/\//i.test(href)) achar('erro', 'canonical-relativo', rel, `canonical relativo: ${href || '(vazio)'}`)
      else if (normalizar(href) && new URL(href).origin !== origem) achar('erro', 'canonical-outra-origem', rel, `canonical fora de ${origem}: ${href}`)
    }
    if (!head.alternates.length) continue

    const porIdioma = new Map()
    for (const alt of head.alternates) {
      const anterior = porIdioma.get(alt.hreflang)
      if (anterior !== undefined && normalizar(anterior) !== normalizar(alt.href)) {
        achar('erro', 'hreflang-repetido', rel, `hreflang ${alt.hreflang} aponta para duas URLs: ${anterior} e ${alt.href}`)
      }
      porIdioma.set(alt.hreflang, alt.href)
    }
    if (!porIdioma.has('x-default')) achar('aviso', 'hreflang-sem-x-default', rel, 'hreflang sem x-default')

    const alvos = head.alternates.filter((alt) => alt.hreflang !== 'x-default')
    if (!alvos.some((alt) => arquivoDa(alt.href) === rel)) achar('erro', 'hreflang-sem-autorreferencia', rel, 'a própria página não está entre as alternativas hreflang')
    for (const alt of alvos) {
      const destino = arquivoDa(alt.href)
      if (destino === rel) continue
      if (!destino) {
        if (normalizar(alt.href) && new URL(alt.href).origin === origem) achar('aviso', 'hreflang-alvo-ausente', rel, `hreflang ${alt.hreflang} aponta para ${alt.href}, sem arquivo na pasta`)
        else if (!normalizar(alt.href)) achar('erro', 'hreflang-url-invalida', rel, `hreflang ${alt.hreflang} com URL inválida: ${alt.href || '(vazia)'}`)
        continue
      }
      const outro = heads.get(destino)
      if (!outro.alternates.some((volta) => volta.hreflang !== 'x-default' && arquivoDa(volta.href) === rel)) {
        achar('erro', 'hreflang-sem-reciprocidade', rel, `${destino} (hreflang ${alt.hreflang}) não aponta de volta para esta página`)
      }
    }
  }

  // llms.txt: informational only.
  const llms = existentes.has('llms.txt')
  achar('info', 'llms-txt', 'llms.txt', `${llms ? 'llms.txt presente' : 'llms.txt ausente'}; é opcional, e o Google não o usa como sinal de ranking`)

  const contar = (nivel) => achados.filter((achado) => achado.nivel === nivel).length
  return {
    resumo: { origem, paginas: paginas.length, erros: contar('erro'), avisos: contar('aviso'), infos: contar('info'), robos_revisados_em: ROBOS_REVISADOS_EM },
    achados,
    robos,
    sitemaps,
  }
}
