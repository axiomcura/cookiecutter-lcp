# Etapa 6 · Perfilamento fenotípico

**Notebook:** `05_phenotypic_profiling.py`

> **Em palavras simples:** desenhar mapas dos seus poços, conferir se a placa ou o número de células explica o que se vê e testar se os tratamentos podem ser distinguidos.

| | |
|---|---|
| Entrada | `per_well_features_selected.parquet` |
| Saída | figuras, tabelas de coordenadas e escores, modelos salvos |

> Uma separação em qualquer destes gráficos **não** demonstra causalidade nem mecanismo. Ela pode vir de toxicidade, número de células, placa ou segmentação.

## Quais poços são usados

Os mapas, as verificações de placa e a correção de lote abaixo usam **todos os poços**. A partir de [É possível distinguir os tratamentos?](#é-possível-distinguir-os-tratamentos), entram apenas as [condições ativas](quality.md#quais-condições-são-ativas) e os controles negativos.

- O formato de um perfil que não difere dos controles é, em grande parte, ruído.
- **Include all conditions** (incluir todas as condições) desliga esse filtro.
- Escolher condições ativas é uma **etapa de seleção**: acurácia, silhueta e clusters calculados depois não são independentes dela.
- Se a etapa 5 não tiver resultados atuais, todos os poços são usados e um aviso é exibido. Se nenhuma condição for ativa, as seções de modelagem são puladas.

A lista do que ficou de fora está em `results/activity_gate_nb05.csv`.

## Mapas

| Método | O que mostra | Como ler |
|---|---|---|
| **PCA** (análise de componentes principais) | as principais direções de variação (até 50 componentes) | cada eixo informa a proporção da variação que explica; as distâncias têm significado |
| **UMAP** | um mapa não linear que mantém vizinhos juntos | os vizinhos são informativos; distâncias entre grupos afastados e tamanhos dos grupos não são |

**SC-11:** a PCA colorida por placa não deve mostrar grupos claros por placa. Um dos painéis colore os poços pela contagem de células: um poço afastado, com muito poucas ou muitas células, pode ser efeito de densidade.

## Efeito de placa, em números

| Medida | Pergunta | Como ler |
|---|---|---|
| **Silhueta** (por placa ou tratamento) | Os poços estão mais perto do próprio grupo do que dos outros? | de −1 a 1. Maior = mais separado. O desejável é **baixa para placa** e maior para tratamento |
| **R² da PERMANOVA** | Que proporção de toda a variação acompanha este fator? | de 0 a 1. Vem com um valor p obtido por 999 embaralhamentos aleatórios |
| **PERMDISP** | Os grupos diferem em **dispersão**? | um valor p pequeno indica dispersões diferentes, o que também pode produzir um resultado na PERMANOVA |

Essas medidas também são calculadas só com os controles negativos, onde qualquer efeito de placa é puramente técnico. Um R² de placa acima de **0.05** nesse caso gera aviso.

## Verificações antes dos modelos supervisionados

| Verificação | Avisa quando |
|---|---|
| Variabilidade dentro do grupo (coeficiente de variação da etapa 4) | mediana acima de **1.5** |
| Dispersão comparada à dos controles negativos | o notebook informa a proporção de características cujo desvio padrão é mais de **3 ×** o dos controles |
| Sensibilidade à escala | compara os valores normalizados com um reescalonamento extra; sem aprovação ou reprovação |

## Número de células

Uma comparação opcional remove, de cada medida, a parte que acompanha `log10(contagem de células)`, ajustada nos controles negativos. É **apenas diagnóstica** e não muda nada nas etapas seguintes. Se o número de células parecer um problema, use o [notebook de contagem de células](extras.md#contagem-de-células-como-fator-de-confusão).

## Correção de lote (opcional)

| Método | Pressupõe |
|---|---|
| **Harmony** | cada placa tem uma mistura parecida de tratamentos |
| **ComBat** | cada placa desloca (e, opcionalmente, estica) cada valor; funciona com menos poços |

Nenhum dos dois funciona se cada placa tiver tratamentos diferentes. A correção nunca é escolhida por você. A comparação com os dados sem correção procura:

| Desejado | Limite padrão |
|---|---|
| Menos variação explicada pela placa | R² reduzido em pelo menos 30% |
| Variação do tratamento preservada | R² perde no máximo 10% (relativo) |
| Separação dos tratamentos preservada | a silhueta perde no máximo 0.05 |
| Capacidade de predição preservada | a acurácia balanceada da dose perde no máximo 5% |

## É possível distinguir os tratamentos?

A **LDA** (análise discriminante linear) encontra as direções que melhor separam grupos conhecidos. Como ela é treinada para separá-los, o gráfico do treinamento **sempre parece bom**. O teste honesto é deixar uma placa de fora (**leave-one-plate-out**): treinar com todas as placas menos uma e prever a placa que ficou de fora. Um poço só pode ser avaliado se o seu grupo também existir em outra placa; os demais são contados em `n_wells_not_scored`.

| Escore | Significado |
|---|---|
| **Acurácia** | proporção de poços previstos corretamente |
| **Acurácia balanceada** | média da proporção de acertos em cada grupo, para que grupos grandes não dominem |
| **F1 macro** | equilíbrio entre precisão e sensibilidade, com média entre os grupos |
| **Matriz de confusão** | quais doses são confundidas com quais |

Compare com o acaso (cerca de 1 / número de grupos).

**SC-12:** uma grande diferença entre o ajuste no treinamento e o desempenho nas placas deixadas de fora indica sobreajuste (overfitting). Precisa de duas placas ou mais.

## Clusters

**SC-13:** o KMeans agrupa os poços em tantos clusters quantas forem as doses (ou os tratamentos) e informa a **silhueta** dos clusters. Apenas exploratório.

> O agrupamento é feito sobre as **coordenadas da LDA**, que já usaram os rótulos. Clusters bem separados ali não são uma evidência independente.

## Matrizes de similaridade (avançado, desligado por padrão)

Cada poço é comparado com todos os outros.

| Medida | "Parecidos" significa |
|---|---|
| **Pearson** | mesmo padrão de altos e baixos |
| **Cosseno** | mesma direção; quase idêntica à de Pearson em dados normalizados |
| **Spearman** | mesma ordem dos valores |
| **Euclidiana** | pequena distância em linha reta |
| **Mahalanobis** | pequena distância depois de considerar medidas correlacionadas |

Distâncias são mostradas como similaridade `1 / (1 + distância)`. Os mapas de calor são ordenados por agrupamento. A similaridade entre réplicas é comparada com a de pares sorteados de tratamentos diferentes.

## Diagnóstico de clusters (avançado, desligado por padrão)

KMeans e agrupamento espectral são aplicados diretamente à PCA, para vários números de clusters.

| Escore | Melhor quando |
|---|---|
| Silhueta | maior |
| Calinski-Harabasz (dispersão entre clusters vs. dentro deles) | maior |
| Davies-Bouldin (sobreposição de clusters vizinhos) | menor |
| Índice de Rand ajustado (concordância com os rótulos de tratamento) | maior; 0 = acaso, 1 = idêntico |
| Estabilidade por bootstrap (mesmos clusters após reamostragem) | maior |
