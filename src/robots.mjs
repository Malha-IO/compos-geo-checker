// robots.txt parsing and matching, following RFC 9309: the crawler uses the group that names it,
// or the "*" group when none does; the longest matching rule wins and Allow wins a tie.

export const ROBOS_REVISADOS_EM = '2026-12-14'

// Crawlers reported on every run. Search crawlers first, then AI crawlers.
export const ROBOS = [
  { nome: 'Googlebot', tipo: 'busca' },
  { nome: 'Bingbot', tipo: 'busca' },
  { nome: 'GPTBot', tipo: 'ia' },
  { nome: 'OAI-SearchBot', tipo: 'ia' },
  { nome: 'ChatGPT-User', tipo: 'ia' },
  { nome: 'PerplexityBot', tipo: 'ia' },
  { nome: 'ClaudeBot', tipo: 'ia' },
  { nome: 'Claude-SearchBot', tipo: 'ia' },
  { nome: 'Google-Extended', tipo: 'ia' },
  { nome: 'Applebot-Extended', tipo: 'ia' },
]

export function lerRobots(texto) {
  const grupos = []
  const sitemaps = []
  let atual = null
  let lendoAgentes = false
  for (const bruta of texto.replace(/^﻿/, '').split(/\r\n|\r|\n/)) {
    const linha = bruta.replace(/#.*$/, '').trim()
    const separador = linha.indexOf(':')
    if (separador < 1) continue
    const chave = linha.slice(0, separador).trim().toLowerCase()
    const valor = linha.slice(separador + 1).trim()
    if (chave === 'sitemap') {
      if (valor) sitemaps.push(valor)
    } else if (chave === 'user-agent') {
      if (!lendoAgentes) {
        atual = { agentes: [], regras: [] }
        grupos.push(atual)
        lendoAgentes = true
      }
      if (valor) atual.agentes.push(valor.toLowerCase())
    } else if (chave === 'allow' || chave === 'disallow') {
      lendoAgentes = false
      // Rules before any User-agent line belong to no group (RFC 9309, section 2.1).
      if (atual && valor) atual.regras.push({ tipo: chave, caminho: valor })
    } else {
      lendoAgentes = false
    }
  }
  return { grupos, sitemaps }
}

function casa(padrao, caminho) {
  const ancorado = padrao.endsWith('$')
  const corpo = ancorado ? padrao.slice(0, -1) : padrao
  const regex = corpo.split('*').map((parte) => parte.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*')
  return new RegExp(`^${regex}${ancorado ? '$' : ''}`).test(caminho)
}

export function podeLer(robots, agente, caminho = '/') {
  const nome = agente.toLowerCase()
  let grupos = robots.grupos.filter((grupo) => grupo.agentes.includes(nome))
  let origem = 'proprio'
  if (!grupos.length) {
    grupos = robots.grupos.filter((grupo) => grupo.agentes.includes('*'))
    origem = grupos.length ? '*' : 'nenhum'
  }
  let melhor = null
  for (const regra of grupos.flatMap((grupo) => grupo.regras)) {
    if (!casa(regra.caminho, caminho)) continue
    const tamanho = regra.caminho.length
    if (!melhor || tamanho > melhor.caminho.length || (tamanho === melhor.caminho.length && regra.tipo === 'allow')) melhor = regra
  }
  return { permitido: !melhor || melhor.tipo === 'allow', grupo: origem, regra: melhor ? `${melhor.tipo}: ${melhor.caminho}` : null }
}
