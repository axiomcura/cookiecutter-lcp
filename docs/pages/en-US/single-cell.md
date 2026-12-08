# Step 8 · Single-cell analysis

**Notebook:** `07_single_cell_analysis.py`

> **In plain words:** look inside the wells. Does a treatment change all cells a little, or a few cells a lot?

| | |
|---|---|
| Input | `single_cell_ready.parquet`; the activity results of step 5 |
| Output | single-cell maps, cluster results, classifier report, feature importance |

This step is optional. A weak result here does not cancel a reproducible well-level result, and a visible cloud of cells does not prove a subpopulation.

## Which cells are used

Checks SC-14 to SC-16 use **all cells**. The maps, clusters and classifier use only cells of [active conditions](quality.md#which-conditions-are-active) and of negative controls, unless you turn on **Include all conditions**. The notebook shows the GO / NO-GO decision and writes `results/activity_gate_nb07.csv`.

> Activity is tested on **well** profiles. A treatment that changes only a small group of cells can be called inactive and be left out. Include all conditions if that is your question.

The notebook stops if `single_cell_ready.parquet` is older than your current settings: run step 4 again.

## Checks

| ID | What it looks at | Warns when |
|---|---|---|
| **SC-14** | number of cells per well, by treatment | visual: very uneven groups can dominate |
| **SC-15** | features with many missing values | more than **5%** missing; they are dropped |
| **SC-16** | unusual cells within each well (robust Mahalanobis distance) | more than **5%** of cells flagged |
| **SC-17** | do the classifier and LDA rank the same features? | optional; usually SKIP |

> **About SC-16:** cells beyond the **99th percentile of their own well** are flagged, so about 1% are flagged even in perfect data. The number does not measure data quality. Flagged cells are left out of this notebook only.

**SC-17** counts how many of the top 20 classifier features are among the top 20 of an LDA axis (10 or more: strong agreement; 5 or more: moderate). Both methods use the treatment labels, so agreement is not proof.

## Preparing the cells

Identifiers and near-constant features are removed, gaps are filled, values are scaled by median and interquartile range and limited to ±20. At most **5,000 cells per treatment** are sampled so that large groups do not dominate. Lower this number if you run out of memory.

## Maps and clusters

| Method | What you get |
|---|---|
| PCA and UMAP | maps of single cells; silhouette by plate and by treatment |
| **HDBSCAN** | clusters of any shape; cells that fit nowhere are **noise** |
| **KMeans** | a chosen number of clusters; the notebook tries several (up to 15) and takes the best silhouette |

For HDBSCAN, read the number of clusters, the noise fraction and the cluster sizes.

## Which features identify a treatment?

A **LightGBM** classifier learns to guess the treatment of a cell. Whole wells are held out for testing (20%), so it cannot learn a well by heart. A treatment whose wells all fall in the test part is used for training instead; a treatment with no test well has empty scores.

| Score, per treatment | Meaning |
|---|---|
| **Precision** | of the cells called X, how many are X |
| **Recall** | of the X cells, how many were found |
| **F1** | balance of the two |
| **Support** | number of test cells |

**SHAP** says how much each feature moved the classifier's decision. The **mean absolute SHAP value** ranks features. It shows what the classifier used, not what the treatment does biologically.
