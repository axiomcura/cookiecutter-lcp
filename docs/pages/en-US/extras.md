# Optional notebooks

In `workspace/analysis/<experiment>/analysis/extras/`. Use them only when their question applies.

## Image quality

**Notebook:** `image_quality.py` · run before step 3, when you have raw images and want signal-to-noise limits.

| Measure | Meaning | Flagged by default when |
|---|---|---|
| `focus_score` | variance of the Laplacian: amount of sharp detail | below the 1st percentile |
| `saturated_fraction` | share of pixels at the 16-bit maximum | above the 99th percentile |
| `zero_fraction` | share of black pixels | above the 99th percentile |
| `snr` | (signal mean − background mean) / background standard deviation; background = darkest 20% of pixels | below the 1st percentile |

It also records mean, median, standard deviation, minimum, maximum and percentiles of intensity, background and signal levels and histogram skewness, summarized per well and channel.

> **Percentile limits always flag about 1% of images**, even in a perfect plate. Look at the thumbnails and set the limits yourself.

Sites in its `excluded_sites.csv` are removed in step 3.

## Cell-count confounder

**Notebook:** `cell_count_confounder_qc.py` · run only if step 6 suggests that cell number drives your profiles.

It correlates the first 10 PCA components with `log10(cell count)`, in all wells and in negative controls only.

| Result | When (absolute correlation 0.4 or more) | Meaning |
|---|---|---|
| technical confounding supported | inside negative controls | correction may be justified |
| biological or inconclusive | only over all wells | likely toxicity or growth: **do not remove it** |
| no strong evidence | neither | keep the original profiles |

You then choose: keep, exclude low-count wells, regress out the cell-count slope fitted in controls, or both. Nothing happens until you press **Apply the decision**.

A correction is saved as a **copy** in `cell_count_qc/` inside your profiles folder and becomes the active version, which step 5, steps 6 to 8 and the recovery notebook read. Choosing **Keep** goes back to the original.

- After a decision, run step 5 again and then steps 6 to 8, with **Overwrite existing outputs** on.
- If you run step 4 again, the copy is out of date and the notebooks stop until you decide again.
- The regression corrects **well** profiles only, not single cells.

## Recovery axis

**Notebook:** `recovery_axis_analysis.py` · only for designs with two reference states, for example *dormant* and *proliferating*.

> **In plain words:** draw a line from the average dormant cell to the average proliferating cell, and see how far along that line each treated cell is.

| Measure | Meaning |
|---|---|
| **Recovery score** | position along the line: 0 = baseline, 1 = proliferative; can be below 0 or above 1 |
| **Orthogonal distance** | distance away from the line: a change that is not recovery |
| Distance to baseline / to proliferative | straight-line distances to each reference |
| Closer-to-proliferative fraction | share of cells nearer the proliferative reference |
| **Proliferative probability** | from a logistic regression trained on the two references |
| Balanced accuracy, ROC AUC, PR AUC (precision-recall) | how well that classifier separates held-out wells; 1 = perfect |
| Feature weights | which measurements make up the line |

Treatments with a single well are left out of the statistical model.

Per well it reports the median, mean, 10th and 90th percentiles and interquartile range of the score. Statistics use **wells**, not cells, with a linear model that accounts for plate.

| Score | Orthogonal distance | Reading |
|---|---|---|
| near 0 | low | like baseline |
| between 0 and 1 | low | partial recovery |
| near 1 | low | recovered |
| any | high | a different phenotype |
