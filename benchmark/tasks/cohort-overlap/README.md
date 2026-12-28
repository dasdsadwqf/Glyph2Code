# cohort-overlap

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cohort-overlap` · **Anchor** `7736e76051ac-p006-74d722582f:1`

Selection Bias Tracking and Detailed Subset Comparison for High-Dimensional Data, p. 6, Fig. 7, panel a

**Drawing source**  [CohortBiasGlyph.vue](../../../dataset/glyphs/cohort-bias/CohortBiasGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "baseline": 100.0,
  "focus": 35.81472,
  "intersection": 35.81472
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py cohort-overlap --example public.png
python evaluation/evaluate.py cohort-overlap --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/cohort-overlap.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
