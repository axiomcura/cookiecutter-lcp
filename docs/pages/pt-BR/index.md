# LiveCellPainting pipeline

De imagens de microscopia de células vivas a perfis fenotípicos conferidos e interpretáveis. Você não precisa programar para acompanhar a análise: cada etapa é um notebook que se explica, e estas páginas explicam cada número que ele mostra.

O código está em [github.com/labnanocell/cookiecutter-lcp](https://github.com/labnanocell/cookiecutter-lcp).

- **[Primeiros passos](quickstart.md)**<br>Instale e crie seu primeiro experimento.
- **[Prepare seus dados](prepare-data.md)**<br>Imagens, saída do CellProfiler e mapa de placa.
- **[Como ler os resultados](reading-results.md)**<br>O que significam PASS, WARN, FAIL e GO.
- **[Métricas e verificações](metrics-index.md)**<br>Consulte qualquer número ou ID de verificação.

## O que o ensaio mede

O Live Cell Painting marca células **vivas** com um único corante, a **laranja de acridina (AO)**, e lê esse corante em duas cores.

| Canal | Nome nos dados | O que se vê |
|---|---|---|
| AO verde | `AOGFP` | DNA e RNA: núcleo, nucléolos e RNA no citoplasma |
| AO vermelho | `AOPI` | corante concentrado em compartimentos ácidos: endossomos tardios, lisossomos e autolisossomos |

> **Cuidado com o vermelho.** O sinal vermelho depende da captação do corante e do pH dentro das vesículas. Diga "o sinal vermelho de AO mudou". Só diga "as vesículas mudaram" se um segundo marcador confirmar.

## O caminho dos seus dados

O CellProfiler encontra cada célula e mede de centenas a milhares de propriedades. Depois os notebooks trabalham na ordem abaixo. O número no nome do arquivo **não** é a ordem de execução.

| Etapa | Arquivo do notebook | Pergunta que responde |
|---|---|---|
| [1. Conversão](convert.md) | `00_convert_to_parquet.py` | A saída do CellProfiler pode ser lida com eficiência? |
| [2. Controle de qualidade](data-qc.md) | `01_data_qc.py` | Quais imagens e células têm problemas técnicos? |
| [3. Reunião das amostras](samples.md) | `04_samples_retrieval.py` | A tabela de células está completa? Quais placas serão analisadas? |
| [4. Perfis por poço](profiles.md) | `02_aggregate_normalize_featureselect.py` | Como é a célula típica de cada poço em relação aos controles? |
| [5. Avaliação de qualidade](quality.md) | `03_quality_metrics.py` | Este experimento é confiável? |
| [6. Perfilamento fenotípico](phenotypes.md) | `05_phenotypic_profiling.py` | Quais tratamentos se parecem? Há efeito de placa? |
| [7. Assinaturas fenotípicas](fingerprints.md) | `06_phenotypic_fingerprints.py` | Quais partes da célula mudaram, e em que direção? |
| [8. Célula única](single-cell.md) | `07_single_cell_analysis.py` | As células de um mesmo tratamento se comportam de formas diferentes? |

> Alguns títulos dentro dos notebooks ainda mostram numeração antiga (por exemplo, `04_samples_retrieval.py` aparece como "01"). Estas páginas sempre usam o **nome do arquivo**. Os notebooks estão em inglês; por isso, os nomes de botões e opções aparecem aqui como na tela.

## Quatro regras que o pipeline segue

1. **Marca antes de remover.** O controle de qualidade rotula as células; remover é uma escolha sua, e fica registrada.
2. **Os dados brutos nunca são alterados**, e resultados existentes não são sobrescritos sem aviso.
3. **Os poços são as réplicas, não as células.** Dez mil células de um mesmo poço são uma única amostra.
4. **Qualidade vem antes da biologia.** Confira controles e réplicas antes de interpretar um fenótipo. Por padrão, as etapas 6 a 8 interpretam apenas os tratamentos que [diferem dos controles negativos](quality.md#quais-condições-são-ativas).
