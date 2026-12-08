# Quickstart

You need [pixi](https://pixi.sh) (installs all the software) and [pipx](https://pipx.pypa.io) (runs cookiecutter once). For image analysis you also need [CellProfiler](https://cellprofiler.org).

## 1. Create your project

```bash
pipx run cookiecutter gh:labnanocell/cookiecutter-lcp
```

Answer the questions (modality, project tag, cell line, perturbation). They only name the project. Then enter the new folder.

## 2. Install the software

```bash
pixi install
pixi run install-browser
pixi run check
```

`install-browser` installs the browser used to save PDF reports. `check` confirms that the libraries import.

## 3. Create an experiment

Name each experiment `YYYY_MM_DD_CellLine_Perturbation_Time`.

```bash
pixi run new-experiment 2026_08_14_Huh7_NPPS_24h
```

This copies the notebooks into `workspace/analysis/<experiment>/analysis/` and creates the folders. It does not overwrite an existing analysis.

## 4. Add your files

| Put | Here |
|---|---|
| CellProfiler output (SQLite or CSV files) | `workspace/backend/<experiment>/` |
| `barcode_platemap.csv` | `workspace/metadata/<experiment>/` |
| Platemap layout files | `workspace/metadata/<experiment>/platemap/` |

See [Prepare your data](prepare-data.md) for the file formats.

## 5. Run the notebooks

Open a notebook in your browser:

```bash
pixi run marimo edit workspace/analysis/<experiment>/analysis/00_convert_to_parquet.py
```

Then continue in this order: `00` → `01` → `04` → `02` → `03` → `05` → `06` → `07`.

A notebook is a page with controls at the top (experiment, thresholds). When you change a control, the results below update.

> **Look at the figures.** You can run a notebook without a browser (`pixi run python <file>`), but profiling, fingerprints and single-cell analysis need a person to judge the plots.

## Run a notebook again

**Overwrite existing outputs** is off by default.

| A new result that differs from the saved one | What happens |
|---|---|
| a table or a model | the notebook stops and names the file |
| a figure | the new figure is saved; the old one moves to a `previous/` folder |
| the provenance file (record of how a result was made) | the old file is kept, without comparison |

Turn the setting on to replace old results. A few figures, such as the plate maps in step 3, are always written again.

> After every run of `02`, run `03` again. Steps `05` to `07` need results from `03` that match the current profiles.

## Save a record

Every pipeline notebook ends with **Save report (HTML + PDF)**. It saves what is on screen to `workspace/analysis/<experiment>/reports/`. It does not rerun anything.

## On Windows

The automatic tests of the project do not run on Windows at the moment.

- Conversion works: step 1 uses a different engine (DuckDB) and gives the same table.
- **Harmony** batch correction has no ready-made Windows package. Install Visual Studio Build Tools with the C++ workload and ClangCL, then run `scripts\install_windows.bat`. If you do not need Harmony, remove it from the modeling spaces in step 6.
