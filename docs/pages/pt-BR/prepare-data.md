# Prepare seus dados

## Imagens e CellProfiler

O pipeline modelo é `workspace/pipelines/templates/analysis.cppipe`. Ele espera duas imagens por campo, chamadas `AOGFP` (verde) e `AOPI` (vermelha). Encontra os núcleos com o Cellpose, depois as células, o citoplasma, os nucléolos e as vesículas, e [faz as medições](measurements.md).

Copie o pipeline para `workspace/pipelines/<experiment>/` e adapte a cópia. Confira os contornos dos objetos em algumas imagens antes de processar uma placa inteira.

## Formatos de exportação

| Módulo do CellProfiler | Arquivos a colocar em `workspace/backend/<experiment>/` |
|---|---|
| ExportToDatabase | um arquivo `.db` ou `.sqlite` por execução |
| ExportToSpreadsheet | uma pasta por execução com `Image.csv`, `Cells.csv`, `Cytoplasm.csv`, `Nuclei.csv` |

Cada arquivo ou pasta se torna uma **placa**, com o nome do arquivo ou da pasta.

## O mapa de placa

O mapa de placa (platemap) informa ao pipeline o que há em cada poço. Ele tem duas partes.

**`barcode_platemap.csv`** liga o nome de cada placa a um arquivo de desenho:

```
Assay_Plate_Barcode,Plate_Map_Name
250123_142801_Plate_1,layout_day1.csv
```

> O código da placa (barcode) deve ser igual ao **nome do arquivo ou da pasta de origem**, e não ao `Plate_1` do CellProfiler.

**O arquivo de desenho**, em `platemap/`, tem uma linha por poço:

```
plate_map_name,well_position,Treatment,Control_Type,Concentration,Cell_Type
layout_day1,B02,untreated,negcon,0,Huh7
layout_day1,B03,amiodarone,poscon,20,Huh7
layout_day1,B04,NPPS,trt,10,Huh7
```

| Coluna | Obrigatória | Significado |
|---|---|---|
| `plate_map_name`, `well_position`, `Treatment`, `Control_Type` | sim | o que há no poço e qual é o seu papel |
| `Concentration` | não | permite a análise de dose-resposta |
| `Time_Point` | não | permite a análise ao longo do tempo |
| `Cell_Type` | não | linhagem celular |

## Controles

| Rótulo | Papel |
|---|---|
| `negcon` ou `con` | controle negativo (veículo ou sem tratamento). Define o que é "normal". |
| `poscon` | controle positivo, com um fenótipo forte já conhecido. Mostra que o ensaio funciona. |
| `trt` | seus tratamentos |

Você pode usar outras palavras; defina-as na etapa de configuração do `04_samples_retrieval.py`.

## Planeje antes de plaquear

A [avaliação de qualidade](quality.md) só consegue testar o que o desenho da placa permite. Uma verificação sem evidência fica como **NOT TESTABLE** (não testável), e nunca conta como aprovada.

| Você precisa de | Para |
|---|---|
| um **controle positivo** com **2 poços ou mais** | sem ele, a decisão é **NO-GO** |
| controles negativos: **2 poços ou mais em cada uma de 2 ou mais placas**, ou **4 ou mais** em uma única placa | o teste de pseudotratamento da [SC-22](quality.md#sc-22--é-possível-detectar-um-fenótipo); sem ele, a decisão é NO-GO |
| pelo menos **5 poços de controle negativo por placa** | uma normalização estável; **6 ou mais** controles também tornam o teste de atividade mais confiável |
| **2 poços ou mais** para cada tratamento e dose (3 a 4 ou mais é melhor) | testar se há atividade |
| **3 doses ou mais** | a tendência com a dose ([SC-21](quality.md#sc-21--o-efeito-aumenta-com-a-dose)) |
| os mesmos tratamentos em **2 placas ou mais** | a concordância entre placas ([SC-20](quality.md#sc-20--condições-ativas-se-reproduzem-entre-placas)) |

Distribua os controles pela placa e não coloque cada tratamento em uma placa própria: assim, não há como separar o efeito da placa do efeito do tratamento.
