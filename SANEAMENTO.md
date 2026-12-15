# Saneamento e abertura

Este checklist foi preenchido e revisado por uma pessoa antes de o repositório deixar de ser privado. O repositório foi aberto em 2026-12-15. Este arquivo registra o que foi conferido, o que continua pendente e a proteção da `main`, aplicada em 2026-12-15.

## Origem deste repositório

Este repositório começou com **um único commit**, criado em 2026-12-15 a partir da árvore revisada da `main` de um repositório privado anterior, que não tinha o histórico do repositório de origem do protótipo. O histórico do repositório anterior não veio junto, porque não servia para abrir:

| Item do repositório anterior | Por que ficou de fora |
| -- | -- |
| Commits anteriores a uma reescrita | O GitHub ainda os servia por SHA, com um e-mail pessoal no metadado. |
| Merge commits dos PRs | O autor usava um e-mail de domínio interno, e a mensagem trazia um identificador interno no nome da branch. |
| Grafia do nome do autor | Diferente da do titular do copyright. |

Decisões do dono do produto, em 2026-12-15: nome do repositório, commit único, autor com o nome do titular e o e-mail `noreply` do GitHub.

Depois da abertura, os SHAs do repositório anterior continuam sem resposta aqui: a API responde que o commit não existe e a página do commit responde 404.

## Varredura automática

### Scanner dedicado

Em 2026-12-15, antes da abertura, o gitleaks v8.30.1 rodou sobre o commit inicial (`82e26d0`). Ele usou a imagem oficial do projeto, num contêiner sem rede, com o repositório montado só para leitura e a saída redigida:

| Modo | Alvo | Resultado |
| -- | -- | -- |
| Histórico (`git`, todas as refs) | Clone espelho com a única ref, `main`, e 1 commit | Nenhum vazamento |
| Diretório (`dir`) | Árvore do commit `82e26d0` | Nenhum vazamento |

### Expressões regulares

Antes do scanner, a varredura usou expressões regulares sobre todo o histórico deste repositório (`git log -p --all`). A mesma varredura foi repetida junto com o scanner, com o mesmo resultado:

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

## Metadados do repositório

Marco de 2026-12-15, conferido depois do merge do segundo PR posterior à abertura e antes deste registro. A tabela descreve a `main` nesse marco. Commits posteriores não estão cobertos por ela; o histórico do próprio repositório é a fonte para eles.

| Verificação | Resultado |
| -- | -- |
| Tipos de commit na `main` | O commit inicial, os commits de conteúdo dos dois PRs posteriores à abertura e um merge commit para cada um desses PRs. |
| Autor e committer | Nos commits de conteúdo e no commit inicial, o nome do titular do copyright com o e-mail `noreply` do GitHub. Nos dois merge commits, o nome da empresa com um e-mail do domínio da empresa como autor, e o GitHub como committer. Veja "Merge commits no histórico público". |
| Visibilidade | `public` |
| Fork | Permitido, como em todo repositório público |
| Segredos de Actions | 0 |
| Webhooks | 0 |
| Deploy keys | 0 |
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
| CI | Roda `node --test` em Node 20, com o token só de leitura, sem segredos e sem deploy. Passou no commit `82e26d0`. |
| Main protegida | Feita em 2026-12-15. Logo depois da abertura, a `main` não tinha proteção nem ruleset. Mais tarde, no mesmo dia, um ruleset passou a proteger a `main`, sem exceções. Veja "Proteção da main", abaixo. |

## Pendências

| Pendência | Situação |
| -- | -- |
| Regras de distribuição autêntica | **Aprovadas.** Em 2026-12-15, o dono do produto aprovou primeiro um resumo das regras e depois os pontos do documento integral que não estavam no resumo. Uma frase do resumo que não estava no documento foi corrigida antes da segunda aprovação. |
| Pessoas com acesso de admin | **Pendente.** Duas pessoas responsáveis foram indicadas pelo dono do produto. Falta confirmar quais contas admin são delas e se as demais contas admin herdadas da organização continuam. |
| Autenticação em dois fatores | **Recomendada.** A organização não exige 2FA. Exigir é uma decisão separada. |
| Varredura com scanner dedicado | Feita. Veja "Scanner dedicado", acima. |
| Revisão humana deste checklist | Feita. Veja abaixo. |

## Merge commits no histórico público

Em 2026-12-15, o primeiro PR depois da abertura entrou na `main` por um merge commit. O conteúdo desse commit é idêntico ao do último commit revisado do PR. O autor do merge commit traz o nome da empresa e um e-mail do domínio da empresa. É o mesmo tipo de metadado que fez o histórico do repositório anterior ficar de fora.

O dono do produto recebeu uma comparação das alternativas e decidiu manter o histórico como está, sem reescrita, e registrar o fato aqui. Pontos da comparação:

- O e-mail é um endereço da empresa, não um endereço pessoal.
- Reescrever a `main` não tiraria o commit do GitHub. Ele continuaria acessível pelo SHA e registrado no PR, e as cópias já feitas não seriam alcançadas.
- Um force push traria riscos para quem já tem o repositório e para os registros que citam o commit.

No mesmo dia, o segundo PR depois da abertura, que registrou essa decisão, também entrou na `main` por um merge commit, com o mesmo tipo de autor. O dono do produto manteve a decisão de aceitar e documentar o histórico, sem reescrita.

Limites deste registro:

- Em 2026-12-15, até a aplicação da proteção, os settings permitiam o merge commit e a `main` não tinha proteção. O PR que acrescentou esta seção também entrou por merge commit.
- Este arquivo não garante o e-mail `noreply` em commits futuros. A identidade de um commit novo depende do método de merge e da conta que faz o merge.
- A proteção aplicada em 2026-12-15 restringe o merge na `main` a squash. Num squash, o autor do commit é a conta de quem faz o merge, com o e-mail definido nessa conta.

## Revisão humana

- [x] Checklist revisado por uma pessoa responsável pelo produto, com a data registrada.

Em 2026-12-15, o dono do produto foi perguntado se tinha revisado este arquivo e respondeu que sim. A pergunta apontava para a `main`, sem citar um commit. Até a resposta, o log de atividade do GitHub registrava um único evento neste repositório: a criação da `main` no commit `82e26d0`, anterior à pergunta. Por isso, a versão revisada é a do commit `82e26d0`. Esta atualização acrescenta os fatos posteriores e marca a revisão como feita. Ela também passa por PR e precisa da sua própria revisão.

## Proteção da main

Em 2026-12-15, o dono do produto escolheu a opção B, descrita abaixo. No mesmo dia, uma conta admin criou o ruleset pela API, enviando o JSON abaixo para `POST /repos/Malha-IO/compos-geo-checker/rulesets`.

### Regras

| Regra | Efeito |
| -- | -- |
| Alvo: o branch padrão (`main`) | Vale só para a `main`. Os branches de trabalho continuam livres. |
| Sem exceções (`bypass_actors` vazio) | Ninguém, nem os admins, passa por cima das regras sem antes editar ou desligar o ruleset, e a edição fica registrada. |
| Bloquear a deleção | A `main` não pode ser apagada. |
| Bloquear o force push (`non_fast_forward`) | O histórico publicado não pode ser reescrito. |
| Histórico linear | Não entram merge commits na `main`. |
| PR obrigatório, só com squash | Toda mudança entra por PR, como um commit só. |
| Sem aprovação obrigatória | Opção B: 0 aprovações e sem aprovação do último push. Aprovações dadas são descartadas a cada push novo. |
| Conversas resolvidas | O PR não entra com comentário de revisão em aberto. |
| Check `test` obrigatório, com o branch atualizado | A CI precisa passar sobre a versão atual da `main`. |

### Opções que foram apresentadas

- **A:** 1 aprovação de outra pessoa, com aprovação do último push. Recomendada quando houver duas pessoas com acesso confirmadas. Com uma pessoa só, nenhum PR conseguiria entrar.
- **B (escolhida):** 0 aprovações e sem aprovação do último push. O PR e a CI continuam obrigatórios, mas sem revisão de outra pessoa.

Passar para a opção A exige editar o ruleset e uma nova decisão do dono do produto.

### JSON enviado

```json
{
  "name": "proteger-main",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": {
    "ref_name": {
      "include": [
        "~DEFAULT_BRANCH"
      ],
      "exclude": []
    }
  },
  "rules": [
    {
      "type": "deletion"
    },
    {
      "type": "non_fast_forward"
    },
    {
      "type": "required_linear_history"
    },
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": true,
        "allowed_merge_methods": [
          "squash"
        ]
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": true,
        "do_not_enforce_on_create": false,
        "required_status_checks": [
          {
            "context": "test",
            "integration_id": 15368
          }
        ]
      }
    }
  ]
}
```

O `integration_id` 15368 é o do GitHub Actions, o app que publica o check `test` neste repositório.

Ao gravar o ruleset, o GitHub acrescentou parâmetros com valores padrão: lista de revisores obrigatórios vazia, restrição de quem descarta revisões desligada e uma aprovação extra para PRs abertos pelo Copilot sem colaborador humano. Pela documentação da API, essa aprovação extra só vale quando o número de aprovações exigido não é zero.

### Verificação

Em 2026-12-15, logo depois da aplicação, a leitura pela API mostrou:

- o ruleset ativo, com as regras acima e sem exceções;
- as cinco regras como efetivas na `main`;
- os branches de trabalho sem regras.

Nenhum push direto na `main` foi tentado como teste, porque, se a regra falhasse, o teste mudaria a `main` pública.

### Impacto

- Pushes direto na `main` deixam de funcionar, inclusive os dos admins.
- Em 2026-12-15, os settings do repositório ainda ofereciam os três métodos de merge. O ruleset barra o merge commit e o rebase na `main`. Desligar os dois nos settings é uma decisão separada, que só deixaria a tela coerente com o ruleset.
- Para manter o e-mail `noreply` num squash, a conta que faz o merge precisa ter o e-mail privado ativado no GitHub.

### Como reverter

Uma conta admin apaga o ruleset ou muda o `enforcement` dele para `disabled`, em Settings → Rules → Rulesets ou pela API.
