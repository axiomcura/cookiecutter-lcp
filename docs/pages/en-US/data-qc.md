# Step 2 · Data quality control

**Notebook:** `01_data_qc.py`

> **In plain words:** find images that are blurred or too bright, and cells that were outlined wrongly. This step only **flags** them. Step 3 removes them if you keep the boxes ticked.

| | |
|---|---|
| Input | Parquet files from step 1; raw images (optional, to show examples) |
| Output | `results/data_qc/`: `site_qc.csv`, `excluded_sites.csv`, `cell_qc.parquet`, `excluded_cells.parquet`, DNA-content tables |

A **site** is one field of view in a well.

> The default thresholds are published starting points, **not validated for your assay**. Look at the example images once per experiment.

## Robust z-score

Several rules use it. It says how far a value is from the typical value of its plate, and it is not distorted by a few extreme values.

```
robust z = (value − median) / (1.4826 × MAD)
```

**MAD** (median absolute deviation) is the typical distance from the median.

## Blur

| | |
|---|---|
| Unit | each site and channel, compared within its plate |
| Measure | CellProfiler `ImageQuality_PowerLogLogSlope`: how much fine detail the image has (lower = blurrier). If CellProfiler did not measure it: `log10` of the focus score (variance of the Laplacian) from the raw image |
| Flag | robust z **below −5** |

> **Watch out:** the score is relative. A plate that is blurred everywhere has no outliers and passes. Look at the montages.

## Saturation

| | |
|---|---|
| Measure | share of pixels at the maximum the camera can record (`PercentMaximal`, counted only when the image maximum is at least 0.99) |
| Flag | **more than 1%** of pixels |

Saturated pixels have lost information: two bright vesicles look equally bright even if one holds far more dye.

A site **fails image QC** if any channel is blurred or saturated. All its cells are then labeled `fail`.

## Segmentation errors

[coSMicQC](https://github.com/cytomining/coSMicQC) computes z-scores of a few measurements **per plate** (using mean and standard deviation) and flags unusual cells. `<DNA>` is the nuclear stain: Hoechst if present, otherwise `AOGFP`.

| Rule | What it catches | A cell is flagged when |
|---|---|---|
| `under_segmented_nuclei` | two nuclei merged into one | `MassDisplacement` z > 0.05 **and** `IntegratedIntensity` z > 1.5 (nucleus, DNA) |
| `poorly_segmented_nuclei` | ragged or irregular outline | `Nuclei_AreaShape_Solidity` z < −1.6 |
| `under_segmented_cells` | cell outline includes a neighbor's nucleus | `Cells_Intensity_IntegratedIntensity_<DNA>` z > 0.5 |

- **Mass displacement:** distance between the center of the shape and the center of the signal.
- **Integrated intensity:** all the signal in the object added up.
- **Solidity:** area divided by the area of the smallest convex outline around it. 1 = smooth and round-like; lower = notches and lobes.

A cell with a missing value in these measurements cannot be checked and also fails.

> **Watch out:** `under_segmented_cells` also flags **healthy dividing cells**, which have twice the DNA. The notebook shows how often. Above about 25% of G2/M cells, consider turning the rule off under Advanced settings, after looking at the crops.

## DNA content

> **In plain words:** a cell that is about to divide has twice the DNA of a resting cell. A histogram of nuclear signal should show a large **G1** peak and a smaller **G2/M** peak near twice its value.

The measure is `log2` of the nuclear integrated intensity, per plate, smoothed. The tallest peak is G1 (located from negative controls when available). Each cell gets a group by its ratio to G1:

| Group | Ratio to G1 | Often |
|---|---|---|
| sub-G1 | below 0.7 | fragments, debris, dying cells |
| G1 | 0.8 to 1.25 | resting |
| between | other values | mostly copying DNA (S phase) |
| G2/M | 1.6 to 2.5 | about to divide |
| >G2 | above 2.8 | many DNA copies or merged nuclei |

These groups are **descriptive**. No cell is removed because of them. Without Hoechst the check is only approximate, because AO green also stains RNA.

## Is QC removing biology?

For each treatment the notebook compares the share of failed cells with the negative controls of the same plate.

```
ratio = fail rate of the treatment / fail rate of negative controls
```

Rows with **ratio ≥ 2 and at least 500 cells** are marked `check`. A treatment that truly makes nuclei large or irregular can look like a segmentation error. Look at its crops. No p-value is given, because cells from one well are not independent samples.
