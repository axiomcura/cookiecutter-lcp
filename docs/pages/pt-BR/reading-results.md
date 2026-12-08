# Como ler os resultados

Os números aparecem com **ponto decimal** (0.05), como no programa.

## IDs de verificação

Muitos resultados têm um ID, como **SC-19** ("sanity check 19", verificação de sanidade 19). O mesmo ID indica a mesma verificação em todo lugar. A [lista completa](metrics-index.md#verificações-de-sanidade) leva a cada explicação.

| Rótulo | Significado | O que fazer |
|---|---|---|
| **PASS** | A condição técnica descrita foi atendida | Siga em frente |
| **WARN** | Há algo para revisar, ou o pipeline removeu algo problemático | Leia a mensagem e olhe a figura |
| **FAIL** | Uma condição obrigatória não foi atendida | Corrija antes de interpretar os resultados |
| **NOT TESTABLE** | O desenho do experimento não fornece evidência. Nunca conta como aprovado | Veja quais poços, doses ou placas faltam |
| **SKIP** | A verificação não se aplica a este desenho (por exemplo, uma só placa) | Nada; não é uma falha |
| **INFO** | Apenas descrição | Leia |
| **REUSED** | Um resultado salvo antes foi carregado, sem novo cálculo | Execute sem checkpoints depois de atualizar o programa |

> Um PASS confirma **uma condição técnica**. Ele não prova que o fenótipo é real nem revela o mecanismo.

## A decisão: GO ou NO-GO

A [avaliação de qualidade](quality.md) termina com uma de três decisões.

| Decisão | Significado |
|---|---|
| **GO** (prosseguir) | Todas as verificações críticas passaram e não há avisos |
| **GO WITH CAUTION** (prosseguir com cautela) | Todas as críticas passaram; pelo menos uma das outras gerou aviso |
| **NO-GO** (não prosseguir) | Uma verificação crítica falhou, **ou não pôde ser testada** |

Em caso de **NO-GO**, confira primeiro o mapa de placa e os rótulos dos controles, depois os próprios poços de controle. Não remova nem renomeie um controle só para a verificação passar.

## Ativa ou inativa

Cada combinação de tratamento e dose também é classificada como **ativa** (difere dos controles negativos), **inativa** ou **não testável** ([como](quality.md#quais-condições-são-ativas)). As etapas 6 a 8 interpretam, por padrão, as condições ativas. A decisão GO/NO-GO vale para o **experimento**; ativa ou inativa vale para uma **condição**.

## Preliminar ou final

Se você ainda não adquiriu todas as placas, defina o modo de análise como **preliminary** no `04_samples_retrieval.py`. Os cálculos são os mesmos, mas a decisão é marcada como preliminar.

## Antes de afirmar algo sobre a biologia

- A avaliação de qualidade deu GO?
- A condição é ativa?
- O efeito pode ser resultado de **menos células** (toxicidade), de **efeito de placa** ou de **segmentação ruim**?
- A diferença aparece em várias réplicas (poços e placas)?
- No vermelho de AO: pode ser captação do corante ou pH das vesículas?
