# Etapa 5 · Avaliação de qualidade

**Notebook:** `03_quality_metrics.py`

> **Em palavras simples:** antes de ler qualquer resultado biológico, pergunte: este experimento consegue detectar um efeito conhecido sem inventar um? E quais tratamentos diferem dos controles negativos?

| | |
|---|---|
| Entrada | `per_well_features_selected.parquet` |
| Saída | `results/quality_metrics/`: `quality_metrics_report.md`, `activity.parquet` (uma linha por condição), `go_nogo.json` (a decisão); figuras |

A decisão se apoia na **precisão média (mean average precision, mAP)**. O Percent Replicating é um número secundário, porque experimentos de Live Cell Painting muitas vezes têm apenas 3 a 4 réplicas por placa.

## Semelhança entre dois poços

Um **perfil** é a lista de todas as medidas de um poço. A **correlação** compara o formato de dois perfis: 1 = mesmo padrão, 0 = sem relação, −1 = opostos. A **similaridade de cosseno** é muito próxima disso em dados normalizados.

## Precisão média (mAP)

> Pegue um poço, ordene os outros do mais parecido ao menos parecido e pergunte: os poços "certos" estão no topo da lista?

Para um poço, a **precisão média** (average precision) é a média da "proporção de poços certos até aqui" em cada posição onde aparece um poço certo. O **mAP** é a média disso entre os poços. 1 = todos os poços certos em primeiro lugar.

*Exemplo:* um poço tem 2 réplicas. Elas aparecem nas posições 1 e 4. A precisão nesses pontos é 1/1 e 2/4, logo a precisão média é (1 + 0.5) / 2 = **0.75**.

O que se considera "certo" muda a pergunta; por isso, leia sempre o nome completo.

| Nome | Poços certos | Pergunta |
|---|---|---|
| **mAP de atividade fenotípica** | réplicas, comparadas apenas com controles negativos | Há algum efeito detectável? |
| **mAP de consistência fenotípica (PC)** | réplicas do mesmo tratamento, entre todos os tratamentos | O tratamento se parece consigo mesmo? |
| **mAP de mecanismo de ação (MoA, distintividade)** | mesmo mecanismo de ação | *Não é calculado neste pipeline* |

## Quais condições são ativas

Uma **condição** é um tratamento em uma dose (apenas o tratamento, se não houver doses). Tempos e tipos celulares são agrupados.

Cada poço de uma condição classifica os outros poços dessa condição em relação **apenas aos poços de controle negativo**. A condição é **ativa** quando o **valor q** fica abaixo de **0.05**. O valor q é um valor p corrigido pelo fato de se testarem muitas condições (taxa de falsas descobertas, FDR).

| Situação | Resultado |
|---|---|
| q abaixo de 0.05 | ativa |
| q igual ou acima de 0.05 | inativa (listada como INFO) |
| apenas um poço | não testável |
| poços de controle negativo | são a referência e não recebem escore |

Um composto inativo é um resultado, não um experimento que deu errado.

> **Atenção:** com apenas 2 réplicas e 4 poços de controle ou menos, ruído puro é chamado de ativo com frequência muito maior que 1 em 20.

As etapas 6 a 8 leem essa lista e, por padrão, interpretam apenas as condições ativas.

## As verificações

| Verificação | Pergunta | Crítica? |
|---|---|---|
| SC-18 | Os perfis estão completos? | **sim** |
| SC-22 | É possível detectar um fenótipo, e apenas um fenótipo real? | **sim** |
| SC-20 | As condições ativas se reproduzem entre placas? | não |
| SC-21 | O efeito aumenta com a dose? | não |
| SC-19 | Os controles se comportam bem em cada placa? | não (secundária) |
| PR-25% | Há tratamentos suficientes que se replicam? | não (secundária) |
| TIME | Curso temporal | apenas informativa |

Cada resultado é **PASS**, **FAIL** (verificação crítica), **WARN** (demais), **NOT TESTABLE** ou **INFO**.

## SC-18 · Os perfis estão prontos

*Crítica.* Um perfil com valores finitos por poço e rótulos completos de tratamento e controle. Poços duplicados ou rótulos ausentes param o notebook. Poucas réplicas (menos de 5 por placa) apenas geram aviso.

## SC-22 · É possível detectar um fenótipo

*Crítica.* Dois testes precisam passar.

| Teste | Condição para passar | O que mostra |
|---|---|---|
| Controle positivo | todo tratamento de controle positivo é **ativo** em pelo menos uma dose | o ensaio consegue ver um efeito |
| **Pseudotratamento** | um tratamento falso **não** é ativo | o ensaio não inventa um efeito |

O pseudotratamento é uma metade, sorteada, dos poços de controle negativo de cada placa, comparada com os demais poços de controle. O sorteio é fixo, e uma nova execução dá a mesma resposta.

A verificação fica **NOT TESTABLE** se não houver controle positivo, se um controle positivo tiver um só poço ou se houver controles de menos (são necessárias 2 ou mais placas com 2 ou mais poços de controle negativo cada, ou uma placa com 4 ou mais).

> **Atenção:** um PASS do pseudotratamento é uma evidência fraca. Com 6 poços de controle ou mais, ele raramente é ativo; com 4, é ativo por acaso cerca de 1 vez em 5. Não mude a semente do sorteio nem renomeie controles para conseguir um PASS.

## SC-20 · Condições ativas se reproduzem entre placas

*Apenas aviso; precisa de duas placas ou mais.* Para cada condição ativa, um poço precisa encontrar suas réplicas **em outras placas** melhor do que os controles negativos (q abaixo de 0.05). Com um fenótipo fraco e poucos poços de controle, pode haver aviso mesmo sem efeito de placa (cerca de 1 vez em 6 em uma simulação com 2 réplicas e 4 controles).

## SC-21 · O efeito aumenta com a dose

*Apenas aviso; precisa de 3 doses ou mais, acima de zero.* Para cada tratamento ativo em alguma dose, as duas condições precisam valer:

1. a **dose mais alta** é ativa;
2. o [tamanho de efeito](#tamanho-de-efeito-ao-lado-da-atividade) aumenta com a dose: **ρ de Spearman de 0.5 ou mais**. A correlação de Spearman compara posições na ordem; 1 significa "sempre maior em uma dose maior".

Uma dose tóxica pode quebrar a tendência sem que haja nada de errado com o ensaio. Os limites de 3 doses e 0.5 são escolhas deste pipeline.

## SC-19 · Controles se comportam bem, por placa

*Secundária; apenas aviso.* Em cada placa:

| Controle | A correlação mediana entre réplicas deve ser |
|---|---|
| Negativo | **0.10 ou menor** |
| Positivo | **acima de 0.50** |

Um controle com um único poço fica **NOT TESTABLE**.

> O notebook chama esses dois limites de "PR". O valor comparado é a **correlação mediana entre as réplicas** do controle, não uma porcentagem de tratamentos.

## PR-25% · Tratamentos suficientes se replicam

*Secundária; apenas aviso.* Em cada placa, pelo menos **25%** dos tratamentos devem superar o limiar do Percent Replicating.

## Percent Replicating (PR)

> Que proporção dos tratamentos tem réplicas que concordam mais do que pares de poços sorteados?

1. Para cada tratamento, calcule a **correlação mediana** entre suas réplicas.
2. Sorteie 10 mil pares de poços com tratamentos **diferentes**. O **percentil 95** dessas correlações é o limiar.
3. PR = proporção de tratamentos cuja mediana fica acima do limiar.

Vai de 0 a 1.

> **Atenção:** o PR trata todas as doses de um tratamento como réplicas. Por isso, uma resposta real à dose **diminui** o valor.

## Percent Matching (PM)

> Em quantos poços o outro poço mais parecido é uma réplica do mesmo tratamento?

Vai de 0 a 1. Acima de 0.50 é bom. Não entra na decisão.

## Tamanho de efeito ao lado da atividade

Um **tamanho de efeito** por condição: para cada medida, a diferença em relação aos controles negativos em desvios padrão; depois, a raiz da média dos quadrados (RMS) entre todas as medidas. Ele **nunca é negativo** e não é o d de Cohen com sinal das [assinaturas fenotípicas](fingerprints.md).

| | mAP de atividade ≥ 0.5 | mAP de atividade < 0.5 |
|---|---|---|
| **Tamanho de efeito ≥ 0.5** | fenótipo forte e consistente | forte, mas variável entre réplicas |
| **Tamanho de efeito < 0.5** | sutil, mas reprodutível | fenótipo fraco ou ausente |

Esses quatro quadros apenas descrevem. Só o valor q decide se uma condição é ativa.

## Placas e doses, em descrição

Outras duas seções mostram figuras e números que **não** entram na decisão: quanto a concordância entre réplicas cai de dentro de uma placa para entre placas (marcado acima de 30%, quando a concordância dentro da placa é maior que 0.30) e quão parecidas são doses vizinhas em comparação com doses distantes.

## Conferência do código

O mAP de consistência é calculado duas vezes: pelo código do próprio pipeline e pela biblioteca `copairs`, com a mesma medida de similaridade. Uma diferença acima de 0.02 deve ser investigada.

## Curso temporal

Só é executado quando há mais de um tempo. Mostra PR e mAP ao longo do tempo. Apenas informativo.

## Decisão final

| Decisão | Quando |
|---|---|
| **NO-GO** | uma verificação crítica falha **ou não pode ser testada** |
| **GO WITH CAUTION** | todas as críticas passam, e pelo menos uma das outras gera aviso |
| **GO** | todas as críticas passam e não há avisos; as demais que não puderam ser testadas são citadas na justificativa |

Veja [Como ler os resultados](reading-results.md#a-decisão-go-ou-no-go). A decisão pertence a um conjunto exato de perfis: execute esta etapa de novo depois de cada execução da etapa 4.
