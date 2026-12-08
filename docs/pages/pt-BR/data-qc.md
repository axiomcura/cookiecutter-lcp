# Etapa 2 · Controle de qualidade dos dados

**Notebook:** `01_data_qc.py`

> **Em palavras simples:** encontrar imagens desfocadas ou claras demais, e células com contorno errado. Esta etapa apenas **marca** esses casos. A etapa 3 os remove se você deixar as caixas marcadas.

| | |
|---|---|
| Entrada | arquivos Parquet da etapa 1; imagens brutas (opcional, para mostrar exemplos) |
| Saída | `results/data_qc/`: `site_qc.csv`, `excluded_sites.csv`, `cell_qc.parquet`, `excluded_cells.parquet`, tabelas de conteúdo de DNA |

Um **campo** (site) é um campo de visão dentro de um poço.

> Os limiares padrão são pontos de partida publicados, **não validados para o seu ensaio**. Olhe as imagens de exemplo ao menos uma vez por experimento.

## Escore z robusto

Várias regras usam esse escore. Ele indica quão distante um valor está do valor típico da placa, sem ser distorcido por alguns valores extremos.

```
z robusto = (valor − mediana) / (1.4826 × MAD)
```

**MAD** (desvio absoluto mediano) é a distância típica até a mediana.

## Desfoque

| | |
|---|---|
| Unidade | cada campo e canal, comparado dentro da sua placa |
| Medida | `ImageQuality_PowerLogLogSlope` do CellProfiler: quanto detalhe fino a imagem tem (menor = mais desfocada). Se o CellProfiler não mediu: `log10` do escore de foco (variância do laplaciano) calculado na imagem bruta |
| Marcado | z robusto **abaixo de −5** |

> **Atenção:** o escore é relativo. Uma placa inteiramente desfocada não tem outliers e passa. Olhe as montagens de imagens.

## Saturação

| | |
|---|---|
| Medida | proporção de pixels no valor máximo que a câmera registra (`PercentMaximal`, contado apenas quando o máximo da imagem é de pelo menos 0.99) |
| Marcado | **mais de 1%** dos pixels |

Pixels saturados perderam informação: duas vesículas brilhantes parecem iguais mesmo que uma tenha muito mais corante.

Um campo **é reprovado no controle de qualidade de imagem** se algum canal estiver desfocado ou saturado. Todas as suas células recebem o rótulo `fail`.

## Erros de segmentação

O [coSMicQC](https://github.com/cytomining/coSMicQC) calcula, **por placa**, escores z de algumas medidas (com média e desvio padrão) e marca células incomuns. `<DNA>` é o marcador nuclear: Hoechst, se houver; caso contrário, `AOGFP`.

| Regra | O que detecta | A célula é marcada quando |
|---|---|---|
| `under_segmented_nuclei` | dois núcleos unidos em um | `MassDisplacement` z > 0.05 **e** `IntegratedIntensity` z > 1.5 (núcleo, DNA) |
| `poorly_segmented_nuclei` | contorno recortado ou irregular | `Nuclei_AreaShape_Solidity` z < −1.6 |
| `under_segmented_cells` | contorno da célula inclui o núcleo da vizinha | `Cells_Intensity_IntegratedIntensity_<DNA>` z > 0.5 |

- **Deslocamento de massa** (mass displacement): distância entre o centro da forma e o centro do sinal.
- **Intensidade integrada:** a soma de todo o sinal do objeto.
- **Solidez:** área dividida pela área do menor contorno convexo ao redor. 1 = liso e arredondado; menor = com reentrâncias e lóbulos.

Uma célula sem valor em alguma dessas medidas não pode ser avaliada e também é reprovada.

> **Atenção:** `under_segmented_cells` também marca **células saudáveis em divisão**, que têm o dobro de DNA. O notebook mostra com que frequência. Acima de cerca de 25% das células em G2/M, considere desligar a regra em Advanced settings (configurações avançadas), depois de olhar os recortes.

## Conteúdo de DNA

> **Em palavras simples:** uma célula prestes a se dividir tem o dobro do DNA de uma célula em repouso. O histograma do sinal nuclear deve mostrar um pico grande em **G1** e um menor em **G2/M**, perto do dobro desse valor.

A medida é o `log2` da intensidade integrada do núcleo, por placa, com suavização. O pico mais alto é G1 (localizado nos controles negativos, quando disponíveis). Cada célula recebe um grupo conforme a razão em relação a G1:

| Grupo | Razão em relação a G1 | Em geral |
|---|---|---|
| sub-G1 | abaixo de 0.7 | fragmentos, detritos, células morrendo |
| G1 | 0.8 a 1.25 | em repouso |
| intermediário | outros valores | em sua maioria copiando o DNA (fase S) |
| G2/M | 1.6 a 2.5 | prestes a se dividir |
| >G2 | acima de 2.8 | muitas cópias de DNA ou núcleos unidos |

Esses grupos são **descritivos**. Nenhuma célula é removida por causa deles. Sem Hoechst, a verificação é apenas aproximada, porque o verde de AO também marca RNA.

## O controle de qualidade está removendo biologia?

Para cada tratamento, o notebook compara a proporção de células reprovadas com a dos controles negativos da mesma placa.

```
razão = taxa de reprovação do tratamento / taxa de reprovação dos controles negativos
```

Linhas com **razão ≥ 2 e pelo menos 500 células** recebem a marca `check` (conferir). Um tratamento que realmente deixa os núcleos grandes ou irregulares pode parecer um erro de segmentação. Olhe os recortes. Não há valor p, porque células de um mesmo poço não são amostras independentes.
