# merge-consistency-member

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `merge-consistency-member` · **Catalog anchor** `bda1f706a44e-p007-e928c525d6:1`

A Structural Average of Labeled Merge Trees for Uncertainty Visualization, p. 7, Fig. 9

**Drawing source**  [MergeConsistencyGlyph.vue](../../glyphs/merge-consistency/MergeConsistencyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.330019
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py merge-consistency-member --example public.png
python evaluation/evaluate.py merge-consistency-member --reference target.png --index 0
~~~
