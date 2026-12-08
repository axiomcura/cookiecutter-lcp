# How to read results

## Check IDs

Many results carry an ID such as **SC-19** ("sanity check 19"). The same ID means the same check everywhere. The [full list](metrics-index.md#sanity-checks) links to each explanation.

| Label | Meaning | What to do |
|---|---|---|
| **PASS** | The stated technical condition holds | Continue |
| **WARN** | Something to review, or the pipeline removed something problematic | Read the message and look at the figure |
| **FAIL** | A required condition does not hold | Fix it before you interpret results |
| **NOT TESTABLE** | Your design gives no evidence either way. It is never a pass | Check which wells, doses or plates are missing |
| **SKIP** | The check does not apply to this design (for example, one plate) | Nothing; this is not a failure |
| **INFO** | Description only | Read it |
| **REUSED** | An earlier saved result was loaded and not recalculated | Rerun without checkpoints after a software update |

> A PASS confirms **one technical condition**. It does not prove that a phenotype is real or tell you its mechanism.

## The decision: GO or NO-GO

The [quality gate](quality.md) ends with one of three verdicts.

| Verdict | Meaning |
|---|---|
| **GO** | All critical checks pass and nothing warns |
| **GO WITH CAUTION** | All critical checks pass; at least one other check warns |
| **NO-GO** | A critical check failed, **or could not be tested** |

With **NO-GO**, look first at the platemap and the control labels, then at the control wells themselves. Do not remove or relabel a control only to make the check pass.

## Active or inactive

Each treatment and dose is also called **active** (differs from the negative controls), **inactive** or **not testable** ([how](quality.md#which-conditions-are-active)). Steps 6 to 8 interpret active conditions by default. The verdict is about the **experiment**; active or inactive is about one **condition**.

## Preliminary or final

If your plates are not all acquired, set the analysis mode to **preliminary** in `04_samples_retrieval.py`. The same calculations run, but the verdict is labeled preliminary.

## Before you claim biology

- Did the quality gate give GO?
- Is the condition active?
- Could the effect be **fewer cells** (toxicity), a **plate effect**, or **bad segmentation**?
- Is the difference seen across replicate wells and plates?
- For AO red: could it be dye uptake or vesicle pH?
