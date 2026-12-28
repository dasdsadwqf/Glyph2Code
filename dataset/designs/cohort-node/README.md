# cohort-node

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cohort-node` · **Catalog anchor** `7736e76051ac-p005-4c12c8b3b5:1`

Selection Bias Tracking and Detailed Subset Comparison for High-Dimensional Data, p. 5, Fig. 5

**Drawing source**  [CohortBiasGlyph.vue](../../glyphs/cohort-bias/CohortBiasGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "population": 1,
  "drift": 0.0,
  "role": "baseline",
  "excluded": false
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py cohort-node --example public.png
python evaluation/evaluate.py cohort-node --reference target.png --index 0
~~~
