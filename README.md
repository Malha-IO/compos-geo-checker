# geo-check

`geo-check` confere a parte técnica de indexação de um site estático, a partir da pasta gerada pelo build: `robots.txt`, sitemap, `canonical` e `hreflang`. Não acessa a rede e não tem dependências.

O projeto é desenvolvido com o compOS. O compOS, da Componite, é uma plataforma de governança para o desenvolvimento de software com agentes de IA. O protótipo passou por etapas, gates de qualidade e revisão humana antes do merge no repositório de origem. Neste repositório, cada etapa fica registrada em [FLUXO.md](FLUXO.md).

Licença: [Apache 2.0](LICENSE). Veja também o [NOTICE](NOTICE).

## O que confere

| Área | Regras |
| -- | -- |
| `robots.txt` | Para cada robô de busca e de IA da lista, informa se ele pode ler `/`. Segue o RFC 9309: usa o grupo do robô ou o grupo `*`, a regra mais longa vence, e `Allow` vence o empate. |
| Sitemap | Encontra o sitemap pelo `robots.txt` ou em `/sitemap.xml` e segue os índices. Acusa sitemap vazio ou truncado. Confere a origem de cada `<loc>`, se há arquivo para ela e se as alternativas de idioma são recíprocas. |
| Páginas HTML | Confere o `canonical` (ausente, repetido, relativo ou de outra origem). No `hreflang`, confere a autorreferência, a reciprocidade, o `x-default` e se há idioma repetido. |
| `llms.txt` | Só informa se o arquivo existe. É opcional, e o Google não o usa como sinal de ranking. |

Robôs da lista, revisada em 2026-12-14:

- de busca: Googlebot e Bingbot;
- de IA: GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, Claude-SearchBot, Google-Extended e Applebot-Extended.

## O que não faz

- **Não garante ranking, indexação nem citação por IA.** Confere só se a base técnica está coerente.
- **Não faz requisições HTTP:** status, redirecionamentos e resposta por user-agent ficam para uma fase futura.
- **Não lê schema.org nem dados estruturados.**
- **Não usa um parser de HTML completo.** Lê as tags `<link>` e `<meta>` do HTML gerado, depois de tirar comentários, `<script>`, `<style>` e `<template>`. Um HTML muito fora do padrão pode escapar.

## Como rodar

Precisa de Node 20 ou mais novo.

```
node geo-check.mjs <pasta> --site https://exemplo.com [--json] [--strict-bots]
```

| Opção | Efeito |
| -- | -- |
| `--json` | Imprime o relatório em JSON: `resumo`, `achados`, `robos` e `sitemaps`. |
| `--strict-bots` | Um robô da lista bloqueado em `/` conta como erro, e não como aviso. |

| Código de saída | Quando |
| -- | -- |
| 0 | Sem erros. |
| 1 | Pelo menos um erro. |
| 2 | Uso errado. A mensagem começa com `erro:`. |

Exemplo, num site Nuxt:

```
npm run generate
node geo-check.mjs .output/public --site https://exemplo.com
```

## Testes

```
node --test
```

## Limites conhecidos

- Uma URL corresponde a um arquivo assim:
  - `a/index.html` responde por `/a/` e por `/a`;
  - `a.html` responde por `/a.html` e por `/a`.

  Servidores com outras regras de reescrita podem precisar de ajuste.
- Links simbólicos dentro da pasta são ignorados.

## Como este projeto foi feito

- [FLUXO.md](FLUXO.md): as etapas do workflow, com datas, decisões e onde houve revisão humana.
- [SANEAMENTO.md](SANEAMENTO.md): o checklist de saneamento para abrir o código, com o que já foi conferido e o que ainda está pendente.
