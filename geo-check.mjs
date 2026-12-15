#!/usr/bin/env node
// geo-check: checks the indexing basics of a static site build folder, offline.

import { realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { UsoInvalido, check } from './src/check.mjs'

const AJUDA = `uso: node geo-check.mjs <pasta> --site <https://dominio> [--json] [--strict-bots]

  <pasta>         saída do build do site, por exemplo .output/public
  --site          origem pública do site
  --json          imprime o relatório em JSON
  --strict-bots   conta como erro um robô da lista bloqueado em /

códigos de saída: 0 sem erros, 1 com erros, 2 uso errado`

export function lerArgumentos(argv) {
  const opcoes = { json: false, strictBots: false, ajuda: false, pasta: null, site: null }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--json') opcoes.json = true
    else if (arg === '--strict-bots') opcoes.strictBots = true
    else if (arg === '--help' || arg === '-h') opcoes.ajuda = true
    else if (arg === '--site') {
      opcoes.site = argv[i + 1] ?? null
      i += 1
    } else if (arg.startsWith('--site=')) opcoes.site = arg.slice('--site='.length)
    else if (arg.startsWith('-')) throw new UsoInvalido(`opção desconhecida: ${arg}`)
    else if (opcoes.pasta === null) opcoes.pasta = arg
    else throw new UsoInvalido(`argumento a mais: ${arg}`)
  }
  return opcoes
}

export function formatarTexto(relatorio) {
  const { resumo, achados, robos } = relatorio
  const linhas = [`geo-check ${resumo.origem}: ${resumo.paginas} páginas, ${resumo.erros} erros, ${resumo.avisos} avisos, ${resumo.infos} informações`]
  linhas.push('', `robôs (lista revisada em ${resumo.robos_revisados_em}):`)
  for (const robo of robos) linhas.push(`  ${robo.permitido ? 'pode ler' : 'BLOQUEADO'}  ${robo.nome} (${robo.tipo})${robo.regra ? ` [${robo.regra}]` : ''}`)
  const porArquivo = new Map()
  for (const achado of achados) {
    if (!porArquivo.has(achado.arquivo)) porArquivo.set(achado.arquivo, [])
    porArquivo.get(achado.arquivo).push(achado)
  }
  for (const [arquivo, lista] of [...porArquivo].sort(([a], [b]) => a.localeCompare(b))) {
    linhas.push('', arquivo)
    for (const achado of lista) linhas.push(`  ${achado.nivel.padEnd(5)} ${achado.regra}: ${achado.mensagem}`)
  }
  return linhas.join('\n')
}

export function main(argv, saida = process.stdout, erros = process.stderr) {
  try {
    const opcoes = lerArgumentos(argv)
    if (opcoes.ajuda) {
      saida.write(`${AJUDA}\n`)
      return 0
    }
    if (opcoes.pasta === null) throw new UsoInvalido('falta a pasta do build')
    const relatorio = check(opcoes.pasta, { site: opcoes.site, strictBots: opcoes.strictBots })
    saida.write(`${opcoes.json ? JSON.stringify(relatorio, null, 2) : formatarTexto(relatorio)}\n`)
    return relatorio.resumo.erros ? 1 : 0
  } catch (erro) {
    if (!(erro instanceof UsoInvalido)) throw erro
    erros.write(`erro: ${erro.message}\n${AJUDA}\n`)
    return 2
  }
}

// Run only when called as a script; the comparison uses real paths because of symlinked folders such as /tmp on macOS.
const real = (caminho) => {
  try {
    return realpathSync(caminho)
  } catch {
    return null
  }
}
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) process.exitCode = main(process.argv.slice(2))
