# Step 5 · Quality gate

**Notebook:** `03_quality_metrics.py`

> **In plain words:** before you read any biology, ask: can this experiment detect a known effect without inventing one? And which treatments differ from the negative controls?

| | |
|---|---|
| Input | `per_well_features_selected.parquet` |
| Output | `results/quality_metrics/`: `quality_metrics_report.md`, `activity.parquet` (one row per condition), `go_nogo.json` (the verdict); figures |

The verdict rests on **mean average precision (mAP)**. Percent Replicating is a secondary number, because Live Cell Painting designs often have only 3 to 4 replicates per plate.

## Similarity of two wells

A **profile** is the list of all measurements of one well. **Correlation** compares the shape of two profiles: 1 = same pattern, 0 = unrelated, −1 = opposite. **Cosine similarity** is very close to it for normalized data.

## Mean average precision (mAP)

> Take one well, sort other wells from most to least similar, and ask: are the "right" wells at the top of the list?

For one well, **average precision** is the mean of "share of correct wells so far" at each position where a correct well appears. **mAP** averages this over wells. 1 = all correct wells ranked first.

*Example:* a well has 2 replicates. They appear at positions 1 and 4. Precision there is 1/1 and 2/4, so average precision is (1 + 0.5) / 2 = **0.75**.

What "right" means changes the question, so always read the full name.

| Name | Right wells | Question |
|---|---|---|
| **Phenotypic activity mAP** | replicates, ranked against negative controls only | Is there any detectable effect? |
| **Phenotypic consistency (PC) mAP** | replicates of the same treatment, among all treatments | Does the treatment look like itself? |
| **MoA (distinctiveness) mAP** | same mechanism of action | *Not computed in this pipeline* |

## Which conditions are active

A **condition** is one treatment at one dose (the treatment alone if you have no doses). Time points and cell types are pooled.

Each well of a condition ranks the other wells of that condition against the **negative-control wells only**. The condition is **active** when the **q-value** is below **0.05**. A q-value is a p-value corrected for testing many conditions (false discovery rate).

| Situation | Result |
|---|---|
| q below 0.05 | active |
| q of 0.05 or more | inactive (listed as INFO) |
| only one well | not testable |
| negative-control wells | they are the reference and get no score |

An inactive compound is a result, not a failed experiment.

> **Watch out:** with only 2 replicates and 4 or fewer control wells, pure noise is called active far more often than 1 time in 20.

Steps 6 to 8 read this list and, by default, interpret only active conditions.

## The checks

| Check | Question | Critical? |
|---|---|---|
| SC-18 | Are the profiles complete? | **yes** |
| SC-22 | Can a phenotype be detected, and only a real one? | **yes** |
| SC-20 | Do active conditions reproduce across plates? | no |
| SC-21 | Does the effect rise with dose? | no |
| SC-19 | Do controls behave on each plate? | no (secondary) |
| PR-25% | Do enough treatments replicate? | no (secondary) |
| TIME | Time course | information only |

Each result is **PASS**, **FAIL** (critical check), **WARN** (other check), **NOT TESTABLE** or **INFO**.

## SC-18 · Profiles are ready

*Critical.* One finite profile per well and complete treatment and control labels. Duplicate wells or missing labels stop the notebook. Few replicates (below 5 per plate) only warn.

## SC-22 · A phenotype can be detected

*Critical.* Two tests must both pass.

| Test | Pass condition | Shows |
|---|---|---|
| Positive control | every positive-control treatment is **active** at one dose or more | the assay can see an effect |
| **Pseudo-treatment** | a fake treatment is **not** active | the assay does not invent an effect |

The pseudo-treatment is a random half of the negative-control wells of each plate, compared with the other control wells. The random choice is fixed, so a rerun gives the same answer.

The check is **NOT TESTABLE** if there is no positive control, if a positive control has one well, or if there are too few controls (you need 2 or more plates with 2 or more negative-control wells each, or one plate with 4 or more).

> **Watch out:** a pseudo-treatment PASS is weak evidence. With 6 or more control wells it is rarely active at all; with 4 it is active by chance about 1 time in 5. Do not change the random seed or relabel controls to get a PASS.

## SC-20 · Active conditions reproduce across plates

*Warning only; needs two or more plates.* For each active condition, a well must find its replicates **on other plates** better than negative controls (q below 0.05). With a weak phenotype and few control wells, it can warn even when there is no plate effect (about 1 time in 6 in a simulation with 2 replicates and 4 controls).

## SC-21 · Effect rises with dose

*Warning only; needs 3 or more doses above zero.* For each treatment that is active at some dose, both must hold:

1. the **highest dose** is active;
2. the [effect size](#effect-size-next-to-activity) rises with dose: **Spearman ρ of 0.5 or more**. Spearman compares ranks, so 1 means "always higher at a higher dose".

A dose that is toxic can break the trend without anything being wrong with the assay. The limits 3 doses and 0.5 are choices of this pipeline.

## SC-19 · Controls behave, per plate

*Secondary; warning only.* On every plate:

| Control | Median replicate correlation must be |
|---|---|
| Negative | **0.10 or lower** |
| Positive | **above 0.50** |

A control with a single well is **NOT TESTABLE**.

> The notebook labels these two limits "PR". The value compared is the control's **median replicate correlation**, not a percentage of treatments.

## PR-25% · Enough treatments replicate

*Secondary; warning only.* On every plate, at least **25%** of treatments should pass the Percent Replicating threshold.

## Percent Replicating (PR)

> Which share of treatments have replicates that agree more than random pairs of wells?

1. For each treatment, take the **median correlation** between its replicates.
2. Take 10,000 random pairs of wells with **different** treatments. Their **95th percentile** is the threshold.
3. PR = share of treatments whose median is above the threshold.

Range 0 to 1.

> **Watch out:** PR treats all doses of a treatment as replicates. A real dose response therefore **lowers** it.

## Percent Matching (PM)

> For how many wells is the most similar other well a replicate of the same treatment?

Range 0 to 1. Above 0.50 is good. It does not enter the verdict.

## Effect size next to activity

One **effect size** per condition: for each measurement, the difference from the negative controls in standard deviations; then the root mean square over all measurements. It is **never negative**, and it is not the signed Cohen's d of the [fingerprints](fingerprints.md).

| | Activity mAP ≥ 0.5 | Activity mAP < 0.5 |
|---|---|---|
| **Effect size ≥ 0.5** | strong, consistent phenotype | strong but variable between replicates |
| **Effect size < 0.5** | subtle but reproducible | no or weak phenotype |

These four boxes describe. Only the q-value decides whether a condition is active.

## Plates and doses, described

Two further sections show figures and numbers that do **not** enter the verdict: how much replicate agreement drops from within a plate to across plates (marked above 30%, when within-plate agreement is above 0.30), and how similar neighboring doses are compared with distant ones.

## Cross-check of the code

PC mAP is calculated twice: by the pipeline's own code and by the `copairs` library with the same similarity. A difference above 0.02 means investigate.

## Time course

Runs only when there is more than one time point. It shows PR and mAP over time. Information only.

## Verdict

| Verdict | When |
|---|---|
| **NO-GO** | a critical check fails **or is not testable** |
| **GO WITH CAUTION** | all critical checks pass, and at least one other check warns |
| **GO** | all critical checks pass and nothing warns; other checks that could not be tested are named in the reason |

See [How to read results](reading-results.md#the-decision-go-or-no-go). The verdict belongs to one exact set of profiles: run this step again after every run of step 4.
