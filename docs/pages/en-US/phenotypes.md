# Step 6 · Phenotypic profiling

**Notebook:** `05_phenotypic_profiling.py`

> **In plain words:** draw maps of your wells, check whether plate or cell number explains what you see, and test whether treatments can be told apart.

| | |
|---|---|
| Input | `per_well_features_selected.parquet` |
| Output | figures, tables of coordinates and scores, saved models |

> A separation in any of these plots does **not** show causality or mechanism. It can come from toxicity, cell number, plate or segmentation.

## Which wells are used

The maps, plate checks and batch correction below use **all wells**. From [Can treatments be told apart?](#can-treatments-be-told-apart) onwards, only [active conditions](quality.md#which-conditions-are-active) and negative controls are used.

- The shape of a profile that does not differ from the controls is mostly noise.
- **Include all conditions** switches this filter off.
- Choosing active conditions is a **selection step**: accuracy, silhouette and clusters computed afterwards are not independent of it.
- If step 5 has no current results, all wells are used and a warning is shown. If no condition is active, the modeling sections are skipped.

The list of what was left out is in `results/activity_gate_nb05.csv`.

## Maps

| Method | What it shows | Read it |
|---|---|---|
| **PCA** | the main directions of variation (up to 50 components) | each axis states the share of variation it explains; distances are meaningful |
| **UMAP** | a non-linear map that keeps neighbors together | neighbors are informative; distances between far groups and group sizes are not |

**SC-11:** PCA colored by plate should show no clear plate groups. One panel colors wells by cell count: an outlying well with very few or very many cells may be a density effect.

## Plate effect, in numbers

| Measure | Question | Read it |
|---|---|---|
| **Silhouette** (by plate or treatment) | Are wells closer to their own group than to others? | −1 to 1. Higher = better separated. You want it **low for plate**, higher for treatment |
| **PERMANOVA R²** | Which share of all variation goes with this factor? | 0 to 1. Comes with a p-value from 999 random reshuffles |
| **PERMDISP** | Do groups differ in **spread**? | a small p-value means spreads differ, which can also drive a PERMANOVA result |

These are also computed on negative controls only, where any plate effect is purely technical. A plate R² there above **0.05** is a warning.

## Checks before supervised models

| Check | Warns when |
|---|---|
| Variability within a group (coefficient of variation from step 4) | median above **1.5** |
| Spread compared with negative controls | the notebook reports the share of features whose standard deviation is more than **3 ×** that of controls |
| Scaling sensitivity | compares the normalized values with an extra rescaling; no pass or fail |

## Cell number

An optional comparison removes the part of each measurement that follows `log10(cell count)`, fitted in negative controls. It is **diagnostic only** and changes nothing downstream. If cell number looks like a problem, use the [cell-count notebook](extras.md#cell-count-confounder).

## Batch correction (optional)

| Method | Assumes |
|---|---|
| **Harmony** | each plate holds a similar mix of treatments |
| **ComBat** | each plate shifts (and optionally stretches) each value; works with fewer wells |

Neither works if each plate holds different treatments. Correction is never chosen for you. The comparison with uncorrected data looks for:

| Wanted | Default limit |
|---|---|
| Less variation explained by plate | R² reduced by at least 30% |
| Treatment variation kept | R² loses at most 10% (relative) |
| Treatment separation kept | silhouette loses at most 0.05 |
| Prediction kept | dose balanced accuracy loses at most 5% |

## Can treatments be told apart?

**LDA** (linear discriminant analysis) finds the directions that best separate known groups. It is trained to separate them, so its training plot **always looks good**. The honest test is **leave-one-plate-out**: train on all plates but one, predict the held-out plate. A well can only be scored if its group also exists on another plate; the others are counted as `n_wells_not_scored`.

| Score | Meaning |
|---|---|
| **Accuracy** | share of wells predicted correctly |
| **Balanced accuracy** | average of the share correct in each group, so large groups do not dominate |
| **Macro F1** | balance of precision and recall, averaged over groups |
| **Confusion matrix** | which doses are mistaken for which |

Compare with chance (about 1 / number of groups).

**SC-12:** a large gap between the training fit and held-out plates means overfitting. Needs two or more plates.

## Clusters

**SC-13:** KMeans groups the wells into as many clusters as there are doses (or treatments) and reports the **silhouette** of the clusters. Exploratory only.

> The clustering runs on the **LDA coordinates**, which already used the labels. Tidy clusters there are not independent evidence.

## Similarity matrices (advanced, off by default)

Every well is compared with every other well.

| Measure | "Alike" means |
|---|---|
| **Pearson** | same up-and-down pattern |
| **Cosine** | same direction; nearly identical to Pearson on normalized data |
| **Spearman** | same ranking of values |
| **Euclidean** | small straight-line distance |
| **Mahalanobis** | small distance after accounting for correlated measurements |

Distances are shown as similarity `1 / (1 + distance)`. Heat maps are ordered by clustering. Replicate similarity is compared with random pairs of different treatments.

## Cluster diagnostics (advanced, off by default)

KMeans and spectral clustering are run directly on PCA, for several numbers of clusters.

| Score | Better when |
|---|---|
| Silhouette | higher |
| Calinski-Harabasz (between-cluster vs within-cluster spread) | higher |
| Davies-Bouldin (overlap of neighboring clusters) | lower |
| Adjusted Rand index (agreement with treatment labels) | higher; 0 = chance, 1 = identical |
| Bootstrap stability (same clusters after resampling) | higher |
