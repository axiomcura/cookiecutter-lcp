# Step 1 · Convert to Parquet

**Notebook:** `00_convert_to_parquet.py`

> **In plain words:** CellProfiler writes several large tables. This step joins them into one fast file with **one row per cell**. Nothing is filtered or changed.

| | |
|---|---|
| Input | `workspace/backend/<experiment>/` |
| Output | `workspace/analysis/<experiment>/outputs/parquet/<plate>.parquet` |

## What it does

It uses [CytoTable](https://github.com/cytomining/CytoTable) to join the Image, Cells, Cytoplasm and Nuclei tables. A cell is kept when its cytoplasm has a parent cell, a parent nucleus and an image. Each cytoplasm is matched to **its own** nucleus through CellProfiler's parent columns, also when your pipeline filters nuclei and numbers them again. The notebook stops if a run has no such column, or if a cell or nucleus would appear in two rows. All image-level columns (plate, well, site, image quality, file paths) are kept for quality control.

Vesicle and nucleolus rows are not joined. Their information is still present as per-cell averages, such as `Cells_Mean_Vesicles_...` (see [Cell measurements](measurements.md#vesicles-and-nucleoli)).

## Options

- **Merge plates:** also writes `all_plates.parquet`. It keeps **only the features present in every plate** and lists the dropped ones. If it exists, later steps read it.
- **Overwrite existing outputs:** turn on after you replace raw files (see [Run a notebook again](quickstart.md#run-a-notebook-again)).
