# Etapa 7 · Assinaturas fenotípicas

**Notebook:** `06_phenotypic_fingerprints.py`

> **Em palavras simples:** para cada tratamento, dizer **o que** mudou (tamanho, brilho, textura...), **onde** (núcleo, citoplasma, vesículas) e **em qual cor**. Em inglês, essa assinatura é chamada de *fingerprint* (impressão digital).

| | |
|---|---|
| Entrada | `per_well_features_selected.parquet` (e não as coordenadas com correção de lote, que não podem ser rastreadas até as medidas) |
| Saída | `results/phenotypic_fingerprints/`, mapas de calor e gráficos de radar |

## Quais condições recebem uma assinatura

Apenas as [condições ativas](quality.md#quais-condições-são-ativas). Um perfil que não difere dos controles ainda assim produz tamanhos de efeito diferentes de zero, e sua assinatura seria quase toda ruído. **Include all conditions** desliga esse filtro. Um controle positivo também só aparece se for ativo.

A situação de cada condição está em `tables/activity_gate_nb06.csv`. Como você selecionou as condições que diferem, os tamanhos de efeito delas não são independentes dessa seleção. Sem resultados atuais da etapa 5, todas as condições são mostradas, com um aviso.

## d de Cohen

O efeito de um tratamento sobre uma medida, em desvios padrão.

```
d = (média do tratamento − média do negcon) / desvio padrão combinado
```

| d | Como ler |
|---|---|
| 0 | mesma média do controle |
| positivo | maior que no controle |
| negativo | menor que no controle |
| valor absoluto maior | mudança maior em relação à variação natural |

Por padrão, o d é calculado **dentro de cada placa** e as placas são combinadas, com mais peso para as que têm mais poços (peso = n_tratamento × n_controle / total). Cada grupo precisa de pelo menos 2 poços. Havendo coluna de concentração, cada dose é uma condição.

> O d é um tamanho, não uma probabilidade. Com poucas réplicas, ele é incerto.

## Agrupamento das medidas

As características são agrupadas pelo nome: **família** (intensidade, textura...), **compartimento**, **canal**, suas combinações e uma **categoria biológica** ampla, como "Nuclear morphology" (morfologia nuclear) ou "Vesicular / lysosomal organization" (organização vesicular / lisossomal). Essas categorias são rótulos para facilitar a leitura, não vias testadas. Veja [Medições celulares](measurements.md).

## Quatro resumos por grupo

| Resumo | Pergunta | Atenção |
|---|---|---|
| **Efeito absoluto médio** | Com que intensidade este grupo mudou? | ignora a direção |
| **Efeito médio com sinal** | Em média, subiu ou desceu? | mudanças opostas se anulam |
| **Efeito absoluto máximo** | Há uma característica muito alterada? | um único valor atípico pode defini-lo |
| **Fração alterada** | A mudança é ampla? Proporção de características com d absoluto de **0.8** ou mais | depende do limiar |

## Gráficos

- **Mapas de calor:** grupos por condições.
- **Gráficos de radar:** o formato de uma assinatura. Uma das versões coloca cada condição na escala do seu próprio máximo; portanto, compare a **composição**, não a intensidade.
- **Sobreposição de doses:** apenas com coluna de concentração.
- **Tabela das principais características:** as 30 medidas que mais mudaram em cada condição. Leia-a para ver o que puxa um grupo.

Os controles negativos são a referência e, por isso, não aparecem como colunas.
