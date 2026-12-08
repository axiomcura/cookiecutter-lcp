# LiveCellPainting pipeline

From microscope images of living cells to checked, interpretable phenotypic profiles. You do not need to write code to follow the analysis: each step is a notebook that explains itself, and these pages explain every number it reports.

The code is at [github.com/labnanocell/cookiecutter-lcp](https://github.com/labnanocell/cookiecutter-lcp).

- **[Quickstart](quickstart.md)**<br>Install and create your first experiment.
- **[Prepare your data](prepare-data.md)**<br>Images, CellProfiler output and the platemap.
- **[How to read results](reading-results.md)**<br>What PASS, WARN, FAIL and GO mean.
- **[All metrics and checks](metrics-index.md)**<br>Look up any number or check ID.

## What the assay measures

Live Cell Painting stains **living** cells with one dye, **acridine orange (AO)**, and reads it in two colors.

| Channel | Name in the data | What you see |
|---|---|---|
| AO green | `AOGFP` | DNA and RNA: nucleus, nucleoli, RNA in the cytoplasm |
| AO red | `AOPI` | Dye packed in acidic compartments: late endosomes, lysosomes, autolysosomes |

> **Careful with red.** The red signal depends on dye uptake and on the pH inside vesicles. Say "AO-red signal changed". Say "vesicles changed" only if a second marker supports it.

## The path of your data

CellProfiler finds each cell and measures hundreds to thousands of properties. The notebooks then work in this order. The number in brackets is the notebook file number, which is **not** the run order.

| Step | Notebook file | Question it answers |
|---|---|---|
| [1. Convert](convert.md) | `00_convert_to_parquet.py` | Can the CellProfiler output be read efficiently? |
| [2. Data QC](data-qc.md) | `01_data_qc.py` | Which images and cells are technically bad? |
| [3. Samples retrieval](samples.md) | `04_samples_retrieval.py` | Is the single-cell table complete? Which plates are analysed? |
| [4. Well profiles](profiles.md) | `02_aggregate_normalize_featureselect.py` | What does a typical cell in each well look like, relative to controls? |
| [5. Quality gate](quality.md) | `03_quality_metrics.py` | Can this experiment be trusted? |
| [6. Phenotypic profiling](phenotypes.md) | `05_phenotypic_profiling.py` | Which treatments look alike? Is there a plate effect? |
| [7. Fingerprints](fingerprints.md) | `06_phenotypic_fingerprints.py` | Which parts of the cell changed, and in which direction? |
| [8. Single cells](single-cell.md) | `07_single_cell_analysis.py` | Do cells within a treatment behave differently? |

> Some headings inside the notebooks still show older numbers (for example, `04_samples_retrieval.py` is titled "01"). These pages always use the **file name**.

## Four rules the pipeline follows

1. **It flags before it removes.** Quality control labels cells; removal is your choice and is reported.
2. **Raw data is never changed**, and existing results are not silently overwritten.
3. **Wells are your replicates, not cells.** Ten thousand cells from one well are one sample.
4. **Quality comes before biology.** Check controls and replicates before you interpret a phenotype. By default, steps 6 to 8 interpret only treatments that [differ from the negative controls](quality.md#which-conditions-are-active).
