# Etapa 4 · Perfis por poço

**Notebook:** `02_aggregate_normalize_featureselect.py`

> **Em palavras simples:** resumir cada poço pela sua célula típica, expressar cada medida como "quão diferente dos controles negativos desta placa" e descartar medidas que não trazem informação.

| | |
|---|---|
| Entrada | `single_cell_profiles_qc.parquet` e o mapa de placa |
| Saída | `per_well_features_selected.parquet`, `single_cell_ready.parquet` |

## 1. Adicionar os nomes dos tratamentos

**SC-06 (cobertura da anotação):** toda célula pode ser ligada a um tratamento pela placa e pelo poço? WARN indica que algumas não podem; confira o mapa de placa. Poços que não estão no desenho são removidos e contados.

## 2. Um perfil por poço

Cada medida é a **mediana** de todas as células do poço. A mediana não é puxada por algumas poucas células incomuns.

**SC-07:** exatamente uma linha por poço. Se não for assim, o notebook para.

## 3. Limpeza

Medidas com mais de **20%** de valores ausentes são descartadas. As lacunas restantes são preenchidas com a mediana daquela medida.

**SC-07b:** uma medida que quase não varia nos controles negativos (MAD abaixo de 0.001 em alguma placa) é descartada. Dividir por quase zero criaria números enormes e sem sentido.

## 4. Normalização

Cada placa é normalizada separadamente, em relação aos seus próprios controles negativos (`mad_robustize`).

```
valor normalizado = (valor do poço − mediana do negcon) / (1.4826 × MAD do negcon)
```

| Valor | Leia como |
|---|---|
| 0 | como um poço típico de controle negativo |
| +2 | duas "dispersões do controle" acima |
| −3 | três "dispersões do controle" abaixo |

**SC-09b:** valores além de ±**100** são tratados como erros numéricos, e a medida é descartada.

## 5. Conferir placas e réplicas

**SC-08 (estrutura por placa):** gráficos de PCA antes e depois da normalização, além do **escore de silhueta por placa**. Perto de 0 indica placas misturadas. Um valor claramente positivo indica que os poços ainda se agrupam por placa. Apenas informativo; precisa de duas placas ou mais.

**SC-09 (concordância entre réplicas):** para cada tratamento (e dose), a **correlação** mediana entre seus poços réplicas. WARN se ficar abaixo de **0.20**. Uma tabela mostra também o **coeficiente de variação** (desvio padrão dividido pelo valor absoluto da média).

> **Atenção:** depois da normalização, muitas médias ficam perto de 0, e o coeficiente de variação pode ficar muito grande sem que haja um problema real. Confie mais na correlação.

## 6. Selecionar características

Uma **característica** (feature) é uma coluna de medida. O pipeline usa o pycytominer para descartar:

| Operação | Remove |
|---|---|
| `variance_threshold` | medidas quase constantes |
| `correlation_threshold` | uma de cada par que diz quase a mesma coisa (correlação acima de 0.9) |
| `drop_na_columns` | medidas com muitos valores ausentes (acima de 5%) |
| `blocklist` | medidas reconhecidamente pouco confiáveis |

**SC-10:** WARN se restarem menos de **50** características.

## Configurações que você pode mudar

O notebook as grava no `experiment_config.json`, e a próxima execução começa a partir delas.

| Configuração | Padrão |
|---|---|
| Qual controle negativo define a normalização | tirado das palavras que identificam seus controles |
| Poços a excluir manualmente, um `Placa:Poço` por linha | nenhum |
| Maior proporção de valores ausentes por medida | 20% |
| Menor dispersão dos controles (MAD) | 0.001 |
| Maior valor normalizado | 100 |
| Limites de aviso para coeficiente de variação e correlação entre réplicas | 1.5 e 0.20 |

Excluir um poço manualmente é uma decisão que você precisa conseguir justificar na seção de métodos.

## Resultados intermediários salvos

Cada tabela intermediária (um **checkpoint**) tem ao lado um arquivo `.settings.json`. Com **Reuse on-disk checkpoints** (reutilizar checkpoints do disco) ligado, a tabela só é reaproveitada se a entrada e as configurações que a geraram não mudaram.

> Uma mudança no **código ou na versão de uma biblioteca** não é detectada. Depois de uma atualização, desligue o reaproveitamento por uma execução.

Em seguida, execute a [etapa 5](quality.md) novamente: os resultados dela pertencem a uma versão exata dos perfis.
