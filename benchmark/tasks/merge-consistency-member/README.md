# merge-consistency-member

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `merge-consistency-member` · **Anchor** `bda1f706a44e-p007-e928c525d6:1`

A Structural Average of Labeled Merge Trees for Uncertainty Visualization, p. 7, Fig. 9

**Drawing source**  [MergeConsistencyGlyph.vue](../../../dataset/glyphs/merge-consistency/MergeConsistencyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.330019
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py merge-consistency-member --example public.png
python evaluation/evaluate.py merge-consistency-member --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/merge-consistency-member.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
