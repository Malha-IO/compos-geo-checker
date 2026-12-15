import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { UsoInvalido, check } from '../src/check.mjs'
import { atributos, lerHead } from '../src/html.mjs'
import { lerRobots, podeLer } from '../src/robots.mjs'
import { lerSitemap } from '../src/sitemap.mjs'

const CLI = join(dirname(fileURLToPath(import.meta.url)), '..', 'geo-check.mjs')
// The same script reached through a symbolic link, as /tmp is on macOS.
const ligacao = mkdtempSync(join(tmpdir(), 'geo-check-cli-'))
symlinkSync(join(dirname(fileURLToPath(import.meta.url)), '..'), join(ligacao, 'g'))
const CLI_LINK = join(ligacao, 'g', 'geo-check.mjs')
const SITE = 'https://exemplo.com'
const pastas = [ligacao]
after(() => pastas.forEach((pasta) => rmSync(pasta, { recursive: true, force: true })))

function montar(arquivos) {
  const pasta = mkdtempSync(join(tmpdir(), 'geo-check-'))
  pastas.push(pasta)
  for (const [rel, conteudo] of Object.entries(arquivos)) {
    mkdirSync(dirname(join(pasta, rel)), { recursive: true })
    writeFileSync(join(pasta, rel), conteudo)
  }
  return pasta
}

const pagina = ({ canonical, alternates = [], extra = '' }) => `<!doctype html><html><head>
${canonical === undefined ? '' : `<link rel="canonical" href="${canonical}">`}
${alternates.map(([lang, href]) => `<link rel="alternate" hreflang="${lang}" href="${href}">`).join('\n')}
${extra}</head><body></body></html>`

const alts = [['pt-BR', `${SITE}/`], ['en', `${SITE}/en/`], ['x-default', `${SITE}/`]]
const sitemapBom = `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url><loc>${SITE}/</loc><xhtml:link rel="alternate" hreflang="pt-BR" href="${SITE}/"/><xhtml:link rel="alternate" hreflang="en" href="${SITE}/en/"/></url>
<url><loc>${SITE}/en/</loc><xhtml:link rel="alternate" hreflang="pt-BR" href="${SITE}/"/><xhtml:link rel="alternate" hreflang="en" href="${SITE}/en/"/></url>
</urlset>`

const siteBom = () => ({
  'index.html': pagina({ canonical: `${SITE}/`, alternates: alts }),
  'en/index.html': pagina({ canonical: `${SITE}/en/`, alternates: alts }),
  'robots.txt': `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`,
  'sitemap.xml': sitemapBom,
})

const regras = (relatorio, nivel) => relatorio.achados.filter((achado) => !nivel || achado.nivel === nivel).map((achado) => achado.regra)

describe('robots.txt', () => {
  test('a regra mais longa vence e Allow vence o empate', () => {
    const robots = lerRobots('User-agent: *\nDisallow: /\nAllow: /docs\n\nUser-agent: GPTBot\nDisallow: /docs/\nAllow: /docs/\n')
    assert.equal(podeLer(robots, 'Bingbot', '/').permitido, false)
    assert.equal(podeLer(robots, 'Bingbot', '/docs/x').permitido, true)
    assert.equal(podeLer(robots, 'GPTBot', '/docs/a').permitido, true)
    assert.equal(podeLer(robots, 'gptbot', '/').grupo, 'proprio')
  })

  test('curingas * e $', () => {
    const robots = lerRobots('User-agent: *\nDisallow: /*.pdf$\nDisallow: /tmp*\n')
    assert.equal(podeLer(robots, 'X', '/a/b.pdf').permitido, false)
    assert.equal(podeLer(robots, 'X', '/a/b.pdf?x').permitido, true)
    assert.equal(podeLer(robots, 'X', '/tmpfile').permitido, false)
    assert.equal(podeLer(robots, 'X', '/a').permitido, true)
  })

  test('agentes seguidos formam um grupo, Disallow vazio não bloqueia, comentários são ignorados', () => {
    const robots = lerRobots('﻿# topo\nUser-agent: ClaudeBot\nUser-agent: GPTBot # dois\nDisallow: /\nUser-agent: *\nDisallow:\nSitemap: https://exemplo.com/s.xml\n')
    assert.equal(podeLer(robots, 'ClaudeBot').permitido, false)
    assert.equal(podeLer(robots, 'GPTBot').permitido, false)
    assert.equal(podeLer(robots, 'PerplexityBot').permitido, true)
    assert.deepEqual(robots.sitemaps, ['https://exemplo.com/s.xml'])
  })

  test('sem grupo nenhum, tudo é permitido', () => {
    assert.deepEqual(podeLer(lerRobots(''), 'GPTBot'), { permitido: true, grupo: 'nenhum', regra: null })
  })

  test('robô bloqueado é aviso, ou erro com strictBots', () => {
    const arquivos = { ...siteBom(), 'robots.txt': `User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nAllow: /\n` }
    const pasta = montar(arquivos)
    const normal = check(pasta, { site: SITE })
    assert.deepEqual(regras(normal, 'aviso'), ['robo-bloqueado'])
    assert.equal(normal.robos.find((robo) => robo.nome === 'GPTBot').permitido, false)
    assert.deepEqual(regras(check(pasta, { site: SITE, strictBots: true }), 'erro'), ['robo-bloqueado'])
  })

  test('robots.txt ausente é aviso', () => {
    const arquivos = siteBom()
    delete arquivos['robots.txt']
    assert.deepEqual(regras(check(montar(arquivos), { site: SITE }), 'aviso'), ['robots-ausente'])
  })
})

describe('HTML', () => {
  test('atributos em qualquer ordem, caixa e aspas', () => {
    assert.deepEqual(atributos(`<LINK HREF='/a?x=1&amp;y=2' Rel=canonical data-x>`), { href: '/a?x=1&y=2', rel: 'canonical', 'data-x': '' })
    const head = lerHead(`<link hreflang="EN" rel="alternate" href="/en"><link rel="alternate stylesheet" href="/s.css">
      <!-- <link rel="canonical" href="/comentario"> --><script>"<link rel=canonical href=/script>"</script>
      <meta content="noindex, follow" name="ROBOTS">`)
    assert.deepEqual(head, { canonicals: [], alternates: [{ hreflang: 'en', href: '/en' }], noindex: true })
  })

  test('site correto passa sem erros nem avisos', () => {
    const relatorio = check(montar(siteBom()), { site: SITE })
    assert.deepEqual(regras(relatorio).filter((regra) => regra !== 'llms-txt'), [])
    assert.equal(relatorio.resumo.paginas, 2)
    assert.equal(relatorio.resumo.erros, 0)
  })

  test('canonical ausente, repetido, relativo e de outra origem', () => {
    const relatorio = check(montar({
      ...siteBom(),
      'a.html': pagina({}),
      'b.html': pagina({ canonical: `${SITE}/b`, extra: `<link rel="canonical" href="${SITE}/b2">` }),
      'c.html': pagina({ canonical: '/c' }),
      'd.html': pagina({ canonical: 'https://outro.com/d' }),
    }), { site: SITE })
    const porArquivo = Object.fromEntries(relatorio.achados.map((achado) => [achado.arquivo, achado.regra]))
    assert.equal(porArquivo['a.html'], 'canonical-ausente')
    assert.equal(porArquivo['b.html'], 'canonical-repetido')
    assert.equal(porArquivo['c.html'], 'canonical-relativo')
    assert.equal(porArquivo['d.html'], 'canonical-outra-origem')
  })

  test('hreflang sem autorreferência, sem reciprocidade, repetido e sem x-default', () => {
    const relatorio = check(montar({
      ...siteBom(),
      'index.html': pagina({ canonical: `${SITE}/`, alternates: [['en', `${SITE}/en/`], ['en', `${SITE}/en2/`]] }),
      'en/index.html': pagina({ canonical: `${SITE}/en/`, alternates: [['en', `${SITE}/en/`], ['x-default', `${SITE}/`]] }),
    }), { site: SITE })
    const erros = relatorio.achados.filter((achado) => achado.arquivo === 'index.html').map((achado) => achado.regra).sort()
    assert.deepEqual(erros, ['hreflang-alvo-ausente', 'hreflang-repetido', 'hreflang-sem-autorreferencia', 'hreflang-sem-reciprocidade', 'hreflang-sem-x-default'])
  })

  test('URLs sem barra e arquivos .html casam com o arquivo certo', () => {
    const alternates = [['pt-BR', `${SITE}/sobre`], ['en', `${SITE}/en/about`], ['x-default', `${SITE}/sobre`]]
    const relatorio = check(montar({
      'sobre.html': pagina({ canonical: `${SITE}/sobre`, alternates }),
      'en/about/index.html': pagina({ canonical: `${SITE}/en/about`, alternates }),
      'sitemap.xml': `<urlset><url><loc>${SITE}/sobre</loc></url><url><loc>${SITE}/en/about</loc></url></urlset>`,
      'robots.txt': 'User-agent: *\nAllow: /\n',
    }), { site: SITE })
    assert.deepEqual(regras(relatorio).filter((regra) => regra !== 'llms-txt'), [])
  })

  test('noindex aparece como informação', () => {
    const relatorio = check(montar({ ...siteBom(), 'rascunho.html': pagina({ canonical: `${SITE}/rascunho`, extra: '<meta name="robots" content="noindex">' }) }), { site: SITE })
    assert.ok(relatorio.achados.some((achado) => achado.regra === 'noindex' && achado.nivel === 'info'))
  })

  test('links simbólicos não são seguidos', () => {
    const fora = montar({ 'segredo.html': pagina({}) })
    const pasta = montar(siteBom())
    symlinkSync(fora, join(pasta, 'link'))
    assert.equal(check(pasta, { site: SITE }).resumo.paginas, 2)
  })
})

describe('sitemap', () => {
  test('lê urls, alternativas com qualquer prefixo e entidades', () => {
    const lido = lerSitemap(`<urlset><url><loc> ${SITE}/a?x=1&amp;y=2 </loc><x:link rel="alternate" hreflang="EN" href="${SITE}/en/a"/></url></urlset>`)
    assert.deepEqual(lido.urls, [{ loc: `${SITE}/a?x=1&y=2`, alternates: [{ hreflang: 'en', href: `${SITE}/en/a` }] }])
  })

  test('sitemap ausente é erro', () => {
    const arquivos = siteBom()
    delete arquivos['sitemap.xml']
    arquivos['robots.txt'] = 'User-agent: *\nAllow: /\n'
    assert.deepEqual(regras(check(montar(arquivos), { site: SITE }), 'erro'), ['sitemap-ausente'])
  })

  test('outra origem, sem arquivo, alternativa fora, sem reciprocidade e idioma divergente', () => {
    const xml = `<urlset>
<url><loc>https://outro.com/</loc></url>
<url><loc>${SITE}/sumiu/</loc></url>
<url><loc>${SITE}/</loc><xhtml:link rel="alternate" hreflang="en" href="${SITE}/en/"/><xhtml:link rel="alternate" hreflang="es" href="${SITE}/es/"/></url>
<url><loc>${SITE}/en/</loc><xhtml:link rel="alternate" hreflang="de" href="${SITE}/en/"/></url>
</urlset>`
    const relatorio = check(montar({ ...siteBom(), 'sitemap.xml': xml }), { site: SITE })
    assert.deepEqual(regras(relatorio, 'erro').sort(), ['sitemap-alternativa-fora', 'sitemap-idioma-divergente', 'sitemap-outra-origem', 'sitemap-sem-arquivo', 'sitemap-sem-reciprocidade'])
  })

  test('sitemap vazio ou truncado é erro', () => {
    for (const xml of ['<urlset></urlset>', `<urlset><url><loc>${SITE}/</loc>`]) {
      assert.deepEqual(regras(check(montar({ ...siteBom(), 'sitemap.xml': xml }), { site: SITE }), 'erro'), ['sitemap-vazio'])
    }
  })

  test('índice de sitemaps segue os filhos da mesma origem', () => {
    const relatorio = check(montar({
      ...siteBom(),
      'robots.txt': `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap-index.xml\n`,
      'sitemap-index.xml': `<sitemapindex><sitemap><loc>${SITE}/sitemap.xml</loc></sitemap><sitemap><loc>${SITE}/falta.xml</loc></sitemap></sitemapindex>`,
    }), { site: SITE })
    assert.deepEqual(relatorio.sitemaps, ['sitemap-index.xml', 'sitemap.xml'])
    assert.deepEqual(regras(relatorio, 'erro'), ['sitemap-filho-ausente'])
  })
})

describe('llms.txt', () => {
  test('é só informação, presente ou ausente', () => {
    for (const arquivos of [siteBom(), { ...siteBom(), 'llms.txt': '# exemplo' }]) {
      const achado = check(montar(arquivos), { site: SITE }).achados.find((item) => item.regra === 'llms-txt')
      assert.equal(achado.nivel, 'info')
      assert.match(achado.mensagem, /não o usa como sinal de ranking/)
    }
  })
})

describe('uso e CLI', () => {
  test('erros de uso viram UsoInvalido', () => {
    assert.throws(() => check(montar(siteBom()), {}), UsoInvalido)
    assert.throws(() => check(montar(siteBom()), { site: 'ftp://x' }), UsoInvalido)
    assert.throws(() => check(montar(siteBom()), { site: 'não é url' }), UsoInvalido)
    assert.throws(() => check('/caminho/que/nao/existe', { site: SITE }), UsoInvalido)
  })

  const rodar = (args) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' })

  test('código 0 sem erros, 1 com erros e 2 para uso errado, sem stack trace', () => {
    assert.equal(rodar([montar(siteBom()), '--site', SITE]).status, 0)
    const comErro = siteBom()
    comErro['c.html'] = pagina({ canonical: '/c' })
    const um = rodar([montar(comErro), `--site=${SITE}`])
    assert.equal(um.status, 1)
    assert.match(um.stdout, /canonical-relativo/)
    for (const args of [[], [montar(siteBom())], ['/nao/existe', '--site', SITE], [montar(siteBom()), '--site', SITE, '--xyz'], ['a', 'b', '--site', SITE]]) {
      const resultado = rodar(args)
      assert.equal(resultado.status, 2, args.join(' '))
      assert.match(resultado.stderr, /^erro: /)
      assert.doesNotMatch(resultado.stderr, /at .*\.mjs/)
      assert.equal(resultado.stdout, '')
    }
    assert.equal(rodar(['--help']).status, 0)
    const viaLink = spawnSync(process.execPath, [CLI_LINK, montar(siteBom()), '--site', SITE], { encoding: 'utf8' })
    assert.equal(viaLink.status, 0)
    assert.match(viaLink.stdout, /^geo-check https:\/\/exemplo.com: 2 páginas/)
  })

  test('--json traz resumo, achados, robos e sitemaps', () => {
    const resultado = rodar([montar(siteBom()), '--site', SITE, '--json'])
    const json = JSON.parse(resultado.stdout)
    assert.deepEqual(Object.keys(json), ['resumo', 'achados', 'robos', 'sitemaps'])
    assert.equal(json.resumo.origem, SITE)
    assert.equal(json.robos.length, 10)
  })
})
