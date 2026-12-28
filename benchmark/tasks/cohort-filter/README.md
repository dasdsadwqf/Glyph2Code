# cohort-filter

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cohort-filter` · **Anchor** `7736e76051ac-p005-4c12c8b3b5:17`

Selection Bias Tracking and Detailed Subset Comparison for High-Dimensional Data, p. 5, Fig. 5

**Drawing source**  [CohortBiasGlyph.vue](../../../dataset/glyphs/cohort-bias/CohortBiasGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "drift": 0.8479012399309414,
  "excludedShown": false,
  "outgoingDrift": [
    0.45008883216545315,
    0.07537613012806199
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py cohort-filter --example public.png
python evaluation/evaluate.py cohort-filter --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/cohort-filter.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
