# Cell measurements

These are the numbers CellProfiler takes with the template pipeline, before any statistics.

## Compartments

| Compartment | What it is |
|---|---|
| `Nuclei` | the nucleus, found with Cellpose |
| `Cells` | the whole cell, grown outwards from the nucleus |
| `Cytoplasm` | cell minus nucleus |
| `Nucleoli` | small bright bodies inside the nucleus |
| `Vesicles` | small red (acidic) spots in the cytoplasm |

## How to read a feature name

```
Cytoplasm_Texture_Entropy_AOPI_20_03_256
│         │       │       │    │  │  └ gray levels
│         │       │       │    │  └ direction (00 to 03)
│         │       │       │    └ distance in pixels (5, 10 or 20)
│         │       │       └ image: AO red
│         │       └ which texture measure
│         └ family
└ compartment
```

So: how unpredictable the red signal is in the cytoplasm, comparing pixels 20 apart. Your pipeline may use other image names.

## Families

| Family | Plain meaning | Measured on |
|---|---|---|
| `AreaShape` | size and shape: area, perimeter, solidity, form factor, eccentricity, Zernike and other moments. No color | all five compartments |
| `Intensity` | how much dye: total, mean, median, spread, minimum, maximum, edge values, mass displacement | all five compartments, both colors |
| `Texture` | patterns: smooth, grainy, regular. 13 Haralick measures (e.g. contrast, entropy, correlation) | cells, cytoplasm, nuclei; distances 5, 10, 20 pixels |
| `Granularity` | how much signal sits in spots of each size (sizes 1, small, to 10, large) | cells, cytoplasm, nuclei |
| `RadialDistribution` | where signal sits from center to edge, in 4 rings (`1of4` center, `4of4` edge): share of signal, relative mean, unevenness | **cells only** |
| `Correlation` | do green and red overlap: Pearson, Manders, overlap, rank-weighted, Costes | **nuclei only** |
| `Location` | position in the image | objects |
| `Children` | number of vesicles per cell, nucleoli per nucleus | cells, nuclei |

> **Position is not biology.** `Location_*` and some shape moments (`SpatialMoment`, center, bounding box) depend on where the cell sits in the image. If one is among your top features, be suspicious.

## Vesicles and nucleoli

Their individual rows are not in the single-cell table. They appear as per-cell averages and counts:

| Column pattern | Meaning |
|---|---|
| `Cells_Children_Vesicles_Count` | vesicles in the cell |
| `Cells_Mean_Vesicles_...` | average of a vesicle measurement in the cell |
| `Nuclei_Children_Nucleoli_Count` | nucleoli in the nucleus |
| `Nuclei_Mean_Nucleoli_...` | average of a nucleolus measurement |

## What the colors suggest

| Change in | AO green | AO red |
|---|---|---|
| Intensity | amount of DNA or RNA | dye held in acidic compartments |
| Texture and granularity | chromatin and RNA patterns | how vesicles are clustered and how big spots are |
| Radial distribution | where RNA sits | vesicles near the center or near the edge |

These are hypotheses to test, not conclusions. Rings are centered on the **cell**, not on the nucleus.

## Image measurements

`MeasureImageQuality` records, per image, the blur slope, the percentage of saturated pixels and intensity statistics. [Data QC](data-qc.md#blur) uses them. Texture is also measured on whole images.
