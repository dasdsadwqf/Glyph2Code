# merge-consistency-deviation

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `merge-consistency-deviation` · **Anchor** `bda1f706a44e-p007-e928c525d6:8`

A Structural Average of Labeled Merge Trees for Uncertainty Visualization, p. 7, Fig. 9, panel 中栏

**Drawing source**  [MergeConsistencyGlyph.vue](../../../dataset/glyphs/merge-consistency/MergeConsistencyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.05327600000000002,
    0.124312,
    0.14207100000000003,
    0.15983,
    0.16870900000000003,
    0.17758900000000002,
    0.186468,
    0.195348,
    0.461731
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py merge-consistency-deviation --example public.png
python evaluation/evaluate.py merge-consistency-deviation --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/merge-consistency-deviation.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
