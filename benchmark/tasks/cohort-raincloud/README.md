# cohort-raincloud

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cohort-raincloud` · **Anchor** `1550da4c6fc9-p005-6b181c1733:1`

Visual cohort comparison for spatial single-cell omics-data, p. 5, Fig. 5, panel a

**Drawing source**  [CohortRaincloudGlyph.vue](../../../dataset/glyphs/cohort-raincloud/CohortRaincloudGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py cohort-raincloud --example public.png
python evaluation/evaluate.py cohort-raincloud --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/cohort-raincloud.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
