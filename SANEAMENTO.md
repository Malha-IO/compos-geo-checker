# Saneamento antes de abrir

Este checklist precisa estar completo, e revisado por uma pessoa, antes de o repositório deixar de ser privado. Ele não muda a visibilidade: abrir é uma decisão separada.

## Origem deste repositório

Este repositório começou com **um único commit**, criado em 2026-12-15 a partir da árvore revisada da `main` de um repositório privado anterior, que não tinha o histórico do repositório de origem do protótipo. O histórico do repositório anterior não veio junto, porque não servia para abrir:

| Item do repositório anterior | Por que ficou de fora |
| -- | -- |
| Commits anteriores a uma reescrita | O GitHub ainda os servia por SHA, com um e-mail pessoal no metadado. |
| Merge commits dos PRs | O autor usava um e-mail de domínio interno, e a mensagem trazia um identificador interno no nome da branch. |
| Grafia do nome do autor | Diferente da do titular do copyright. |

Decisões do dono do produto, em 2026-12-15: nome do repositório, commit único, autor com o nome do titular e o e-mail `noreply` do GitHub.

## Varredura automática

Nenhum scanner dedicado (gitleaks, trufflehog) estava instalado. A varredura usou expressões regulares sobre todo o histórico deste repositório (`git log -p --all`):

| Verificação | Ocorrências |
| -- | -- |
| Chave AWS | 0 |
| Token do GitHub | 0 |
| Chaves de Slack, Stripe e Google | 0 |
| Chave privada | 0 |
| Atribuição de senha, segredo, chave de API ou token | 0 |
| ID interno de issue | 0 |
| UUID | 0 |
| E-mail | 1: o endereço `noreply` do trailer de coautoria na mensagem do commit |
| Domínio interno | 0 |
| Caminho local de máquina | 0 |
| Termos da skill e das políticas do compOS | Só as frases que dizem que esse conteúdo **não** está aqui |

Recomendação antes de abrir: rodar também `gitleaks detect` e anexar o resultado aqui.

## Metadados do repositório

| Verificação | Resultado |
| -- | -- |
| Commits | 1 |
| Autor e committer | O nome do titular do copyright com o e-mail `noreply` do GitHub |
| Visibilidade | `private` |
| Fork | Não permitido |
| Segredos de Actions | 0 |
| Webhooks | 0 |
| GitHub Pages | Desligado |
| Wiki | Desligada |
| Descrição e site | Só a descrição da ferramenta, sem site |

## Revisão manual

| Item | Situação |
| -- | -- |
| Nenhum dado de cliente | Ok. Os testes usam só `exemplo.com` e `outro.com`. |
| Nenhum nome de pessoa sem autorização no conteúdo | Ok. O `FLUXO.md` cita só papéis. O `NOTICE` traz o titular do copyright, como a licença pede. |
| Alegações do README | Ok. O README não afirma revisão humana neste repositório e usa a camada 1 da frase aprovada, literal. |
| Nenhum conteúdo da skill, do reasoning pack ou das políticas | Ok. |
| Nenhum ID interno, link ou trecho literal de issue | Ok. O `FLUXO.md` descreve as issues em texto, como manda a regra de exemplos. |
| README presente | Ok. Diz o que a ferramenta faz e não faz e aponta para este checklist e para o `FLUXO.md`. |
| Licença presente | Ok. Apache 2.0, decidida pelo dono do produto. `LICENSE` traz o texto oficial (SHA-256 `cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30`), e `NOTICE` traz o titular do copyright. |
| Organização | Ok. Malha-IO, decidida pelo dono do produto. |
| CI | Roda `node --test` em Node 20, sem segredos e sem deploy. |
| Main protegida | **Pendente.** Configurar ao abrir: checagem `test` obrigatória, uma aprovação, sem force push e sem apagar a branch. |

## Pendências antes de abrir

| Pendência | Situação |
| -- | -- |
| Regras de distribuição autêntica | **Aprovação parcial.** Em 2026-12-15, o dono do produto aprovou um resumo das regras e pediu para não ampliar a aprovação para afirmações que não foram apresentadas. O documento integral das regras tem pontos que não estavam no resumo, e o resumo tem um ponto que não está no documento. O documento só conta como aprovado depois de alinhado ao resumo ou com os pontos que faltam aprovados. |
| Pessoas com acesso de admin | **Pendente.** Duas pessoas responsáveis foram indicadas pelo dono do produto. Falta confirmar quais contas admin são delas e se as demais contas admin herdadas da organização continuam. |
| Varredura com scanner dedicado | Recomendada, ainda não feita. |
| Revisão humana deste checklist | Pendente (abaixo). |

## Revisão humana

- [ ] Checklist revisado por uma pessoa responsável pelo produto, com a data registrada.
