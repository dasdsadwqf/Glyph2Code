# merge-consistency-quantiles

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `merge-consistency-quantiles` · **Anchor** `bda1f706a44e-p007-e928c525d6:15`

A Structural Average of Labeled Merge Trees for Uncertainty Visualization, p. 7, Fig. 9, panel 右栏

**Drawing source**  [MergeConsistencyGlyph.vue](../../../dataset/glyphs/merge-consistency/MergeConsistencyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.388383,
    0.528456,
    0.585758,
    0.681262,
    0.776766
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py merge-consistency-quantiles --example public.png
python evaluation/evaluate.py merge-consistency-quantiles --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/merge-consistency-quantiles.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
