# Medições celulares

São os números que o CellProfiler obtém com o pipeline modelo, antes de qualquer estatística.

## Compartimentos

| Compartimento | O que é |
|---|---|
| `Nuclei` | o núcleo, encontrado com o Cellpose |
| `Cells` | a célula inteira, expandida a partir do núcleo |
| `Cytoplasm` | a célula menos o núcleo |
| `Nucleoli` | pequenos corpos brilhantes dentro do núcleo |
| `Vesicles` | pequenos pontos vermelhos (ácidos) no citoplasma |

## Como ler o nome de uma característica

```
Cytoplasm_Texture_Entropy_AOPI_20_03_256
│         │       │       │    │  │  └ níveis de cinza
│         │       │       │    │  └ direção (00 a 03)
│         │       │       │    └ distância em pixels (5, 10 ou 20)
│         │       │       └ imagem: vermelho de AO
│         │       └ qual medida de textura
│         └ família
└ compartimento
```

Ou seja: quão imprevisível é o sinal vermelho no citoplasma, comparando pixels a 20 de distância. O seu pipeline pode usar outros nomes de imagem.

## Famílias

| Família | Significado simples | Medida em |
|---|---|---|
| `AreaShape` | tamanho e forma: área, perímetro, solidez, fator de forma, excentricidade, momentos de Zernike e outros. Sem cor | os cinco compartimentos |
| `Intensity` | quanto corante: total, média, mediana, dispersão, mínimo, máximo, valores na borda, deslocamento de massa | os cinco compartimentos, nas duas cores |
| `Texture` | padrões: liso, granulado, regular. 13 medidas de Haralick (por exemplo, contraste, entropia, correlação) | células, citoplasma, núcleos; distâncias de 5, 10 e 20 pixels |
| `Granularity` | quanto sinal está em pontos de cada tamanho (de 1, pequeno, a 10, grande) | células, citoplasma, núcleos |
| `RadialDistribution` | onde está o sinal, do centro à borda, em 4 anéis (`1of4` centro, `4of4` borda): proporção do sinal, média relativa, irregularidade | **somente células** |
| `Correlation` | se verde e vermelho se sobrepõem: Pearson, Manders, sobreposição, ponderada por ordem, Costes | **somente núcleos** |
| `Location` | posição na imagem | objetos |
| `Children` | número de vesículas por célula e de nucléolos por núcleo | células, núcleos |

> **Posição não é biologia.** `Location_*` e alguns momentos de forma (`SpatialMoment`, centro, caixa delimitadora) dependem de onde a célula está na imagem. Se um deles aparecer entre as principais características, desconfie.

## Vesículas e nucléolos

As linhas individuais deles não estão na tabela de células. Eles aparecem como médias e contagens por célula:

| Padrão da coluna | Significado |
|---|---|
| `Cells_Children_Vesicles_Count` | vesículas na célula |
| `Cells_Mean_Vesicles_...` | média de uma medida de vesícula na célula |
| `Nuclei_Children_Nucleoli_Count` | nucléolos no núcleo |
| `Nuclei_Mean_Nucleoli_...` | média de uma medida de nucléolo |

## O que as cores sugerem

| Mudança em | AO verde | AO vermelho |
|---|---|---|
| Intensidade | quantidade de DNA ou RNA | corante retido em compartimentos ácidos |
| Textura e granularidade | padrões de cromatina e RNA | como as vesículas se agrupam e o tamanho dos pontos |
| Distribuição radial | onde está o RNA | vesículas perto do centro ou perto da borda |

São hipóteses a testar, não conclusões. Os anéis são centrados na **célula**, não no núcleo.

## Medições da imagem

O `MeasureImageQuality` registra, para cada imagem, a inclinação de desfoque, a porcentagem de pixels saturados e estatísticas de intensidade. O [controle de qualidade](data-qc.md#desfoque) as utiliza. A textura também é medida nas imagens inteiras.
