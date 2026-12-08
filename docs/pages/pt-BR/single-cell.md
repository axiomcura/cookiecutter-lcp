# Etapa 8 · Análise de célula única

**Notebook:** `07_single_cell_analysis.py`

> **Em palavras simples:** olhar dentro dos poços. O tratamento muda um pouco todas as células ou muda muito algumas delas?

| | |
|---|---|
| Entrada | `single_cell_ready.parquet`; os resultados de atividade da etapa 5 |
| Saída | mapas de células, resultados de agrupamento, relatório do classificador, importância das características |

Esta etapa é opcional. Um resultado fraco aqui não anula um resultado reprodutível por poço, e uma nuvem visível de células não prova que exista uma subpopulação.

## Quais células são usadas

As verificações SC-14 a SC-16 usam **todas as células**. Os mapas, os clusters e o classificador usam apenas células de [condições ativas](quality.md#quais-condições-são-ativas) e de controles negativos, a menos que você ligue **Include all conditions**. O notebook mostra a decisão GO / NO-GO e grava `results/activity_gate_nb07.csv`.

> A atividade é testada em perfis de **poços**. Um tratamento que muda apenas um pequeno grupo de células pode ser considerado inativo e ficar de fora. Inclua todas as condições se essa for a sua pergunta.

O notebook para se o `single_cell_ready.parquet` for mais antigo que as configurações atuais: execute a etapa 4 novamente.

## Verificações

| ID | O que observa | Avisa quando |
|---|---|---|
| **SC-14** | número de células por poço, por tratamento | visual: grupos muito desiguais podem dominar |
| **SC-15** | características com muitos valores ausentes | mais de **5%** ausentes; elas são descartadas |
| **SC-16** | células incomuns dentro de cada poço (distância de Mahalanobis robusta) | mais de **5%** das células marcadas |
| **SC-17** | o classificador e a LDA apontam as mesmas características? | opcional; em geral SKIP |

> **Sobre a SC-16:** são marcadas as células além do **percentil 99 do próprio poço**; portanto, cerca de 1% é marcado mesmo em dados perfeitos. O número não mede a qualidade dos dados. As células marcadas ficam de fora apenas neste notebook.

A **SC-17** conta quantas das 20 principais características do classificador estão entre as 20 principais de um eixo da LDA (10 ou mais: forte concordância; 5 ou mais: moderada). Os dois métodos usam os rótulos de tratamento, então a concordância não é uma prova.

## Preparação das células

Identificadores e características quase constantes são removidos, as lacunas são preenchidas, os valores são escalados pela mediana e pelo intervalo interquartil e limitados a ±20. No máximo **5 mil células por tratamento** são amostradas, para que grupos grandes não dominem. Reduza esse número se faltar memória.

## Mapas e clusters

| Método | O que você obtém |
|---|---|
| PCA e UMAP | mapas de células; silhueta por placa e por tratamento |
| **HDBSCAN** | clusters de qualquer formato; células que não se encaixam em nenhum são **ruído** |
| **KMeans** | um número escolhido de clusters; o notebook testa vários (até 15) e fica com o de melhor silhueta |

No HDBSCAN, observe o número de clusters, a fração de ruído e o tamanho dos clusters.

## Quais características identificam um tratamento?

Um classificador **LightGBM** aprende a adivinhar o tratamento de uma célula. Poços inteiros são separados para o teste (20%), para que ele não consiga decorar um poço. Um tratamento cujos poços caem todos no teste é usado no treinamento; um tratamento sem nenhum poço de teste fica com os escores vazios.

| Escore, por tratamento | Significado |
|---|---|
| **Precisão** | das células chamadas de X, quantas são X |
| **Sensibilidade** (recall) | das células X, quantas foram encontradas |
| **F1** | equilíbrio entre as duas |
| **Suporte** | número de células no teste |

O **SHAP** indica quanto cada característica influenciou a decisão do classificador. O **valor SHAP absoluto médio** ordena as características. Ele mostra o que o classificador usou, não o que o tratamento faz biologicamente.
