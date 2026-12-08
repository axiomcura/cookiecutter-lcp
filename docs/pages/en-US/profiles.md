# Step 4 · Well profiles

**Notebook:** `02_aggregate_normalize_featureselect.py`

> **In plain words:** summarize each well by its typical cell, express every measurement as "how different from the negative controls on this plate", and drop measurements that carry no information.

| | |
|---|---|
| Input | `single_cell_profiles_qc.parquet` and the platemap |
| Output | `per_well_features_selected.parquet`, `single_cell_ready.parquet` |

## 1. Add treatment names

**SC-06 (annotation coverage):** can every cell be linked to a treatment through its plate and well? WARN means some cannot; check the platemap. Wells that are not in the layout are removed and counted.

## 2. One profile per well

Each measurement is the **median** over all cells of the well. The median is not pulled by a few unusual cells.

**SC-07:** exactly one row per well. A mismatch stops the notebook.

## 3. Clean

Measurements with more than **20%** missing values are dropped. Remaining gaps are filled with the median of that measurement.

**SC-07b:** a measurement that barely varies in the negative controls (MAD below 0.001 on any plate) is dropped. Dividing by almost zero would create huge, meaningless numbers.

## 4. Normalize

Each plate is normalized on its own, against its own negative controls (`mad_robustize`).

```
normalized = (well value − median of negcon) / (1.4826 × MAD of negcon)
```

| Value | Read it as |
|---|---|
| 0 | like a typical negative-control well |
| +2 | two "control spreads" higher |
| −3 | three "control spreads" lower |

**SC-09b:** values beyond ±**100** are treated as numerical errors and the measurement is dropped.

## 5. Check plates and replicates

**SC-08 (plate structure):** PCA plots before and after normalization, plus the **silhouette score by plate**. Near 0 means plates are mixed. A clearly positive value means wells still group by plate. Advisory; needs two or more plates.

**SC-09 (replicate consistency):** for each treatment (and dose), the median **correlation** between its replicate wells. WARN if below **0.20**. A table also gives the **coefficient of variation** (standard deviation divided by the absolute mean).

> **Watch out:** after normalization many means are near 0, so the coefficient of variation can be very large without a real problem. Trust the correlation more.

## 6. Select features

**Feature** means one measurement column. The pipeline uses pycytominer to drop:

| Operation | Removes |
|---|---|
| `variance_threshold` | nearly constant measurements |
| `correlation_threshold` | one of each pair that says almost the same (correlation above 0.9) |
| `drop_na_columns` | measurements with many missing values (above 5%) |
| `blocklist` | measurements known to be unreliable |

**SC-10:** WARN if fewer than **50** features remain.

## Settings you can change

The notebook saves these in `experiment_config.json`, so the next run starts from them.

| Setting | Default |
|---|---|
| Which negative control defines the normalization | taken from your control words |
| Wells to exclude by hand, one `Plate:Well` per line | none |
| Largest share of missing values per measurement | 20% |
| Smallest control spread (MAD) | 0.001 |
| Largest normalized value | 100 |
| Warning limits for coefficient of variation and replicate correlation | 1.5 and 0.20 |

A well you exclude by hand is a decision you must be able to defend in a methods section.

## Saved intermediate results

Each intermediate table (a **checkpoint**) has a `.settings.json` file next to it. With **Reuse on-disk checkpoints** on, a table is loaded again only if the input and the settings behind it are unchanged.

> A change in the **code or in a library version** is not detected. After an update, turn the reuse off for one run.

Then run [step 5](quality.md) again: its results belong to one exact version of the profiles.
