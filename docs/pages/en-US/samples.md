# Step 3 · Samples retrieval

**Notebook:** `04_samples_retrieval.py`

> **In plain words:** collect all single cells, apply the quality labels, count cells per well, and choose which plates to analyze.

| | |
|---|---|
| Input | Parquet files from step 1 (or raw files for older experiments) |
| Output | `single_cell_profiles_qc.parquet` (and a CSV copy), cell-count table, plate maps |

## Quality labels

Every cell gets two labels with the value `pass`, `fail` or `not assessed`.

| Label | `fail` when |
|---|---|
| `Metadata_image_qc` | its image was blurred or saturated |
| `Metadata_profile_qc` | its outline was flagged as wrong |

Two checkboxes (both on by default) remove the `fail` cells.

## Configuration

This notebook writes `experiment_config.json`: plate format, channels, control words, the minimum number of cells per well (default **100**) and the plates to include. Later steps read it.

## Structure checks

| ID | Question | If not |
|---|---|---|
| **SC-01** | Does every plate have rows and columns of data? | stops |
| **SC-02** | Do all plates have the same measurements? | stops |
| **SC-03** | Is plate and well information complete? | stops |
| **SC-04** | Does every well reach the minimum cell count? | warns; wells are kept |
| **SC-05** | Cell-count map of each plate, on one color scale | look at it |

## Reading the cell-count map

Cell count is often your first biological and technical signal. Few cells can mean toxicity, slower growth, or a seeding or imaging problem. Patterns along edges, rows or columns usually mean a plate problem.

## Missing values

A report lists missing and infinite values per measurement. It changes nothing; step 4 handles them.
