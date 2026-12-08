# Etapa 3 · Reunião das amostras

**Notebook:** `04_samples_retrieval.py`

> **Em palavras simples:** reunir todas as células, aplicar os rótulos de qualidade, contar as células por poço e escolher quais placas analisar.

| | |
|---|---|
| Entrada | arquivos Parquet da etapa 1 (ou arquivos brutos, em experimentos antigos) |
| Saída | `single_cell_profiles_qc.parquet` (e uma cópia em CSV), tabela de contagem de células, mapas de placa |

## Rótulos de qualidade

Cada célula recebe dois rótulos com o valor `pass`, `fail` ou `not assessed` (não avaliada).

| Rótulo | `fail` quando |
|---|---|
| `Metadata_image_qc` | a imagem estava desfocada ou saturada |
| `Metadata_profile_qc` | o contorno foi marcado como errado |

Duas caixas de seleção (ambas marcadas por padrão) removem as células `fail`.

## Configuração

Este notebook grava o `experiment_config.json`: formato da placa, canais, palavras que identificam os controles, número mínimo de células por poço (padrão **100**) e placas a incluir. As etapas seguintes leem esse arquivo.

## Verificações de estrutura

| ID | Pergunta | Se não |
|---|---|---|
| **SC-01** | Todas as placas têm linhas e colunas de dados? | para |
| **SC-02** | Todas as placas têm as mesmas medidas? | para |
| **SC-03** | A informação de placa e poço está completa? | para |
| **SC-04** | Todos os poços atingem o número mínimo de células? | avisa; os poços são mantidos |
| **SC-05** | Mapa de contagem de células de cada placa, na mesma escala de cores | observe |

## Como ler o mapa de contagem de células

A contagem de células costuma ser o primeiro sinal biológico e técnico. Poucas células podem indicar toxicidade, crescimento mais lento ou um problema de plaqueamento ou de aquisição. Padrões nas bordas, linhas ou colunas geralmente indicam um problema na placa.

## Valores ausentes

Um relatório lista, para cada medida, os valores ausentes e infinitos. Ele não muda nada; a etapa 4 trata disso.
