# All metrics and checks

Use your browser or the search box (Ctrl or ⌘ + K) to find a name.

## Sanity checks

| ID | Question | Step |
|---|---|---|
| SC-01 | Does each plate contain data? | [3](samples.md#structure-checks) |
| SC-02 | Same measurements on all plates? | [3](samples.md#structure-checks) |
| SC-03 | Plate and well information complete? | [3](samples.md#structure-checks) |
| SC-04 | Enough cells per well? | [3](samples.md#structure-checks) |
| SC-05 | Cell-count plate maps | [3](samples.md#reading-the-cell-count-map) |
| SC-06 | Every cell has a treatment? | [4](profiles.md#1-add-treatment-names) |
| SC-07 | One profile per well? | [4](profiles.md#2-one-profile-per-well) |
| SC-07b | Features with no spread in controls removed | [4](profiles.md#3-clean) |
| SC-08 | Plate structure left after normalization? | [4](profiles.md#5-check-plates-and-replicates) |
| SC-09 | Do replicates agree? | [4](profiles.md#5-check-plates-and-replicates) |
| SC-09b | Impossibly large values removed | [4](profiles.md#4-normalize) |
| SC-10 | Enough features left? | [4](profiles.md#6-select-features) |
| SC-11 | Do wells group by plate? | [6](phenotypes.md#maps) |
| SC-12 | Does separation hold on a new plate? | [6](phenotypes.md#can-treatments-be-told-apart) |
| SC-13 | Cluster tightness | [6](phenotypes.md#clusters) |
| SC-14 | Cells per well, by treatment | [8](single-cell.md#checks) |
| SC-15 | Features with missing values | [8](single-cell.md#checks) |
| SC-16 | Unusual cells within wells | [8](single-cell.md#checks) |
| SC-17 | Classifier and LDA agreement | [8](single-cell.md#checks) |
| SC-18 | Profiles ready for quality metrics? | [5](quality.md#sc-18--profiles-are-ready) |
| SC-19 | Do controls behave on each plate? | [5](quality.md#sc-19--controls-behave-per-plate) |
| SC-20 | Do active conditions reproduce across plates? | [5](quality.md#sc-20--active-conditions-reproduce-across-plates) |
| SC-21 | Does the effect rise with dose? | [5](quality.md#sc-21--effect-rises-with-dose) |
| SC-22 | Is a phenotype detectable, and only a real one? | [5](quality.md#sc-22--a-phenotype-can-be-detected) |

The verdict also reports [PR-25%](quality.md#pr-25--enough-treatments-replicate). Only SC-18 and SC-22 are critical.

## Metrics

| Metric | In one line | Explained in |
|---|---|---|
| Blur, saturation | is the image usable | [Data QC](data-qc.md#blur) |
| Segmentation outlier z-scores | is the cell outline plausible | [Data QC](data-qc.md#segmentation-errors) |
| DNA content groups | cell-cycle position | [Data QC](data-qc.md#dna-content) |
| QC fail-rate ratio | does QC remove biology | [Data QC](data-qc.md#is-qc-removing-biology) |
| Cells per well | density and toxicity | [Samples](samples.md#reading-the-cell-count-map) |
| MAD-normalized value | distance from controls | [Profiles](profiles.md#4-normalize) |
| Replicate correlation, CV | replicate agreement | [Profiles](profiles.md#5-check-plates-and-replicates) |
| Percent Replicating | share of reproducible treatments | [Quality](quality.md#percent-replicating-pr) |
| Percent Matching | nearest neighbor is a replicate | [Quality](quality.md#percent-matching-pm) |
| PC and activity mAP | ranking of replicates | [Quality](quality.md#mean-average-precision-map) |
| q-value, active or inactive | does a condition differ from controls | [Quality](quality.md#which-conditions-are-active) |
| Spearman ρ of effect size and dose | does the effect rise with dose | [Quality](quality.md#sc-21--effect-rises-with-dose) |
| Effect size (root mean square) | overall size of change | [Quality](quality.md#effect-size-next-to-activity) |
| Silhouette, PERMANOVA, PERMDISP | group separation and spread | [Profiling](phenotypes.md#plate-effect-in-numbers) |
| LDA accuracy, balanced accuracy, F1 | prediction on held-out plates | [Profiling](phenotypes.md#can-treatments-be-told-apart) |
| Pearson, cosine, Spearman, Euclidean, Mahalanobis | similarity of wells | [Profiling](phenotypes.md#similarity-matrices-advanced-off-by-default) |
| Calinski-Harabasz, Davies-Bouldin, adjusted Rand | cluster quality | [Profiling](phenotypes.md#cluster-diagnostics-advanced-off-by-default) |
| Cohen's d and its summaries | effect per measurement | [Fingerprints](fingerprints.md#cohens-d) |
| Precision, recall, F1, SHAP | single-cell classifier | [Single cells](single-cell.md#which-features-identify-a-treatment) |
| Focus, SNR, zero fraction | raw image quality | [Optional](extras.md#image-quality) |
| Cell-count correlation | is density a confounder | [Optional](extras.md#cell-count-confounder) |
| Recovery score, orthogonal distance, AUC | position between two states | [Optional](extras.md#recovery-axis) |
