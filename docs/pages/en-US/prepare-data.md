# Prepare your data

## Images and CellProfiler

The template pipeline is `workspace/pipelines/templates/analysis.cppipe`. It expects two images per field of view, named `AOGFP` (green) and `AOPI` (red). It finds nuclei with Cellpose, then cells, cytoplasm, nucleoli and vesicles, and [measures them](measurements.md).

Copy the pipeline to `workspace/pipelines/<experiment>/` and adapt it there. Check the object outlines on a few images before you run a full plate.

## Export formats

| CellProfiler module | Files to place in `workspace/backend/<experiment>/` |
|---|---|
| ExportToDatabase | one `.db` or `.sqlite` file per run |
| ExportToSpreadsheet | one folder per run with `Image.csv`, `Cells.csv`, `Cytoplasm.csv`, `Nuclei.csv` |

Each file or folder becomes one **plate**, named after the file or folder.

## The platemap

The platemap tells the pipeline what is in each well. It has two parts.

**`barcode_platemap.csv`** links each plate name to a layout file:

```
Assay_Plate_Barcode,Plate_Map_Name
250123_142801_Plate_1,layout_day1.csv
```

> The barcode must equal the **raw file or folder name**, not CellProfiler's `Plate_1`.

**A layout file** in `platemap/` has one row per well:

```
plate_map_name,well_position,Treatment,Control_Type,Concentration,Cell_Type
layout_day1,B02,untreated,negcon,0,Huh7
layout_day1,B03,amiodarone,poscon,20,Huh7
layout_day1,B04,NPPS,trt,10,Huh7
```

| Column | Required | Meaning |
|---|---|---|
| `plate_map_name`, `well_position`, `Treatment`, `Control_Type` | yes | what is in the well and its role |
| `Concentration` | no | enables dose-response analysis |
| `Time_Point` | no | enables time-course analysis |
| `Cell_Type` | no | cell line |

## Controls

| Label | Role |
|---|---|
| `negcon` or `con` | negative control (vehicle or untreated). Defines "normal". |
| `poscon` | positive control with a known strong phenotype. Shows the assay works. |
| `trt` | your treatments |

You can use other words; set them in the configuration step of `04_samples_retrieval.py`.

## Plan before you plate

The [quality gate](quality.md) can only test what your layout allows. A check without evidence is **NOT TESTABLE**, never a pass.

| You need | For |
|---|---|
| a **positive control** with **2 or more wells** | without it the verdict is **NO-GO** |
| negative controls: **2 or more wells on each of 2 or more plates**, or **4 or more** on a single plate | the pseudo-treatment test in [SC-22](quality.md#sc-22--a-phenotype-can-be-detected); without it the verdict is NO-GO |
| at least **5 negative-control wells per plate** | a stable normalization; **6 or more** controls also make the activity test more reliable |
| **2 or more wells** for each treatment and dose (3 to 4 or more is better) | testing whether it is active |
| **3 or more doses** | the dose trend ([SC-21](quality.md#sc-21--effect-rises-with-dose)) |
| the same treatments on **2 or more plates** | the plate agreement check ([SC-20](quality.md#sc-20--active-conditions-reproduce-across-plates)) |

Spread controls over the plate, and do not put each treatment on its own plate: then plate and treatment cannot be separated.
