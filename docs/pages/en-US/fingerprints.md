# Step 7 · Phenotypic fingerprints

**Notebook:** `06_phenotypic_fingerprints.py`

> **In plain words:** for each treatment, say **what** changed (size, brightness, texture...), **where** (nucleus, cytoplasm, vesicles) and **in which color**.

| | |
|---|---|
| Input | `per_well_features_selected.parquet` (not batch-corrected coordinates, which cannot be traced to measurements) |
| Output | `results/phenotypic_fingerprints/`, heat maps and radar plots |

## Which conditions get a fingerprint

Only [active conditions](quality.md#which-conditions-are-active). A profile that does not differ from the controls still gives non-zero effect sizes, so its fingerprint would be mostly noise. **Include all conditions** switches this off. A positive control also appears only if it is active.

The status of every condition is in `tables/activity_gate_nb06.csv`. Because you selected the conditions that differ, their effect sizes are not independent of that selection. Without current results from step 5, all conditions are shown with a warning.

## Cohen's d

The effect of one treatment on one measurement, in standard deviations.

```
d = (mean of treatment − mean of negcon) / pooled standard deviation
```

| d | Read it |
|---|---|
| 0 | same average as control |
| positive | higher than control |
| negative | lower than control |
| larger absolute value | larger change relative to the natural spread |

By default d is computed **within each plate** and the plates are combined, with more weight for plates with more wells (weight = n_treatment × n_control / total). Each group needs at least 2 wells. With a concentration column, each dose is its own condition.

> d is a size, not a probability. With few replicate wells it is uncertain.

## Grouping the measurements

Features are grouped by their names: **family** (intensity, texture...), **compartment**, **channel**, their combinations, and a broad **biological signature** such as "Nuclear morphology" or "Vesicular / lysosomal organization". These signatures are labels for reading, not tested pathways. See [Cell measurements](measurements.md).

## Four summaries per group

| Summary | Question | Watch out |
|---|---|---|
| **Mean absolute effect** | How strongly is this group changed? | ignores direction |
| **Mean signed effect** | Up or down on average? | opposite changes cancel out |
| **Maximum absolute effect** | Is there one very strong feature? | one outlier can set it |
| **Fraction altered** | Is the change broad? Share of features with absolute d of **0.8** or more | depends on the threshold |

## Plots

- **Heat maps:** groups by conditions.
- **Radar plots:** the shape of a fingerprint. One version scales each condition to its own maximum, so compare **composition**, not strength.
- **Dose overlays:** only with a concentration column.
- **Top features table:** the 30 most changed measurements per condition. Read it to check what drives a group.

Negative controls are the reference, so they do not appear as columns.
