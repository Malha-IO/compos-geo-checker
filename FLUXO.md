# Relatório do fluxo

O `geo-check` é desenvolvido com o workflow do compOS: uma issue, etapas com papel e gate e autorização a cada ação. Este arquivo registra as etapas, as datas e as decisões, inclusive onde a revisão humana aconteceu e onde ainda está pendente.

Ele não traz o conteúdo da skill, do reasoning pack nem das políticas do compOS. As issues aparecem descritas em texto, sem ID interno, sem link e sem nomes de pessoas: só o papel de quem decidiu.

| Data | Etapa | O que aconteceu |
| -- | -- | -- |
| 2026-12-14 | Discovery | O papel de produto propôs quatro candidatos a projeto de exemplo. O `geo-check` foi o recomendado. |
| 2026-12-14 | Discovery | O dono do produto aprovou o `geo-check` como projeto de exemplo. |
| 2026-12-14 | Specification | Escopo da fase 1: offline, sem dependências, com `robots.txt`, sitemap, `canonical`, `hreflang` e `llms.txt` opcional. |
| 2026-12-14 | Architecture Review | Módulos separados por regra, RFC 9309 para robôs e nenhum stack trace em erro de uso. |
| 2026-12-14 | Implementation | Protótipo e testes, num repositório privado de origem, com revisão humana antes do merge. |
| 2026-12-14 | Discovery | Uma nova issue tratou do repositório próprio. O dono do produto autorizou o projeto de exemplo público. Licença, organização e segunda pessoa com acesso ficaram como propostas. |
| 2026-12-14 | Specification | Critérios: repositório privado, um único commit inicial sem o histórico de origem, CI com Node 20 e saneamento registrado. |
| 2026-12-14 | Architecture Review | `package.json` sem dependências, CI só com testes e `FLUXO.md` anonimizado. Sem arquivo `LICENSE` até a decisão. |
| 2026-12-14 | Implementation | Repositório privado criado com o código copiado sem histórico, a CI e o [SANEAMENTO.md](SANEAMENTO.md). |
| 2026-12-14 | QA Validation | Uma QA independente devolveu o trabalho: e-mail pessoal nos metadados dos commits, uma alegação de revisão humana sem evidência neste repositório e o número de contas com acesso descrito errado. |
| 2026-12-14 | Implementation | Commits reescritos com o e-mail `noreply` do GitHub, README e `FLUXO.md` corrigidos e saneamento atualizado. |
| 2026-12-14 | QA Validation | Uma nova QA aprovou o repositório privado saneado. Ela registrou que o GitHub ainda serve por SHA os commits anteriores à reescrita, e por isso a abertura não pode ser feita mudando a visibilidade deste repositório. |
| 2026-12-15 | Release Review | O dono do produto decidiu a organização no GitHub, a licença Apache 2.0, o titular do copyright e as duas pessoas responsáveis. O trabalho voltou para Implementation para registrar as decisões. |
| 2026-12-15 | Implementation | `LICENSE` com o texto oficial da Apache 2.0, `NOTICE` com o titular, campo de licença no `package.json` e README e saneamento atualizados, num PR. |
| 2026-12-15 | QA Validation | Uma QA independente aprovou o PR. Ela observou que o mapeamento das contas de admin para as duas pessoas responsáveis continua pendente. |
| 2026-12-15 | Release Review | Uma pessoa mesclou o PR. O merge commit trouxe ao histórico um e-mail de domínio interno e um identificador interno no nome da branch. O trabalho voltou para Implementation. |
| 2026-12-15 | Implementation | README ajustado para a versão pública e saneamento com o caminho de abertura por um repositório novo, com um único commit feito a partir da árvore da `main`. Num PR. |
| 2026-12-15 | QA Validation | Uma QA independente aprovou o PR. |
| 2026-12-15 | Release Review | Antes da revisão final, este relatório voltou para Implementation para corrigir a tabela e registrar as etapas do dia. |
| 2026-12-15 | Implementation | Tabela do relatório corrigida e etapas do dia registradas, no mesmo PR. |
| 2026-12-15 | QA Validation | Uma QA independente aprovou o PR. |
| 2026-12-15 | Release Review | Uma pessoa mesclou o PR. |
| 2026-12-15 | Release Review | O dono do produto escolheu o nome do repositório novo e aprovou um commit único, com o nome do titular e o e-mail `noreply` do GitHub. Também aprovou um resumo das regras de distribuição, sem ampliar a aprovação para pontos que não foram apresentados. |
| 2026-12-15 | Implementation | Este repositório foi criado, privado, com um único commit a partir da árvore revisada do repositório anterior, e com o saneamento atualizado. |
| 2026-12-15 | QA Validation | Uma QA aprovou este repositório no commit único: histórico de 1 commit, testes e CI verdes, SHAs do repositório anterior sem resposta aqui e saneamento coerente. |
| 2026-12-15 | Release Review | O dono do produto aprovou os pontos das regras de distribuição que não estavam no resumo, depois de corrigida uma frase do resumo que não estava no documento. Também informou que revisou o [SANEAMENTO.md](SANEAMENTO.md). O log do GitHub mostra que a `main` tinha só o commit inicial nesse momento. |
| 2026-12-15 | Release Review | A issue foi concluída com o repositório ainda privado. Tornar público ficou como decisão separada. |
| 2026-12-15 | Abertura | Antes da abertura, uma varredura com gitleaks no histórico e na árvore do commit inicial não encontrou vazamentos. |
| 2026-12-15 | Abertura | O dono do produto informou que tornou o repositório público. Uma verificação depois da abertura confirmou o acesso público, a `main` ainda no commit inicial e a `main` sem proteção. |
| 2026-12-15 | Implementation | Uma nova issue atualizou o [SANEAMENTO.md](SANEAMENTO.md) e este relatório depois da abertura e propôs uma proteção da `main`, sem aplicá-la. Num PR. |
| 2026-12-15 | Release Review | Uma pessoa mesclou o PR por um merge commit. O autor desse commit usava um e-mail do domínio da empresa. |
| 2026-12-15 | Release Review | Depois de receber uma comparação das alternativas, o dono do produto decidiu manter o histórico público como está, sem reescrita, e documentá-lo. |
| 2026-12-15 | Implementation | O [SANEAMENTO.md](SANEAMENTO.md) e este relatório registraram o merge commit e a decisão, num PR. |
| 2026-12-15 | Release Review | Esse PR também foi mesclado por um merge commit, de novo com um e-mail do domínio da empresa como autor. |
| 2026-12-15 | Release Review | O dono do produto manteve a decisão de aceitar e documentar o histórico, sem reescrita. |
| 2026-12-15 | Implementation | O [SANEAMENTO.md](SANEAMENTO.md) passou a descrever o histórico como um marco datado, sem garantir a identidade de commits futuros, num PR. |
| 2026-12-15 | Release Review | Esse PR também foi mesclado por um merge commit. |
| 2026-12-15 | Release Review | O dono do produto escolheu a opção B da proposta de proteção da `main`, sem aprovação obrigatória. |
| 2026-12-15 | Implementation | Uma nova issue aplicou a proteção da `main` com uma conta admin, pela API. A leitura das regras efetivas confirmou a aplicação. |
| 2026-12-15 | Implementation | O [SANEAMENTO.md](SANEAMENTO.md) passou a registrar a proteção aplicada, num PR. |

As próximas linhas entram a cada etapa.
