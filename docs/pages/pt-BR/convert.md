# Etapa 1 · Conversão para Parquet

**Notebook:** `00_convert_to_parquet.py`

> **Em palavras simples:** o CellProfiler grava várias tabelas grandes. Esta etapa as une em um único arquivo, rápido de ler, com **uma linha por célula**. Nada é filtrado nem alterado.

| | |
|---|---|
| Entrada | `workspace/backend/<experiment>/` |
| Saída | `workspace/analysis/<experiment>/outputs/parquet/<plate>.parquet` |

## O que ela faz

Usa o [CytoTable](https://github.com/cytomining/CytoTable) para unir as tabelas Image, Cells, Cytoplasm e Nuclei. Uma célula é mantida quando o seu citoplasma tem uma célula, um núcleo e uma imagem correspondentes. Cada citoplasma é ligado ao **seu próprio** núcleo pelas colunas "Parent" (objeto de origem) do CellProfiler, mesmo quando o seu pipeline filtra os núcleos e os numera de novo. O notebook para se uma execução não tiver essa coluna, ou se uma célula ou um núcleo fosse aparecer em duas linhas. Todas as colunas da imagem (placa, poço, campo, qualidade de imagem, caminhos dos arquivos) são mantidas para o controle de qualidade.

As linhas de vesículas e nucléolos não são unidas. A informação delas continua presente como médias por célula, como `Cells_Mean_Vesicles_...` (veja [Medições celulares](measurements.md#vesículas-e-nucléolos)).

## Opções

- **Merge plates** (unir placas): grava também `all_plates.parquet`. Ele mantém **apenas as características presentes em todas as placas** e lista as descartadas. Se existir, as etapas seguintes leem esse arquivo.
- **Overwrite existing outputs:** ligue depois de substituir os arquivos brutos (veja [Executar um notebook novamente](quickstart.md#executar-um-notebook-novamente)).
