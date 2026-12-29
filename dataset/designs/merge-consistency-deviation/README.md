# merge-consistency-deviation

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/merge-consistency-deviation/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `merge-consistency-deviation` · **Catalog anchor** `bda1f706a44e-p007-e928c525d6:8`

A Structural Average of Labeled Merge Trees for Uncertainty Visualization, p. 7, Fig. 9, panel middle column

**Drawing source**  [MergeConsistencyGlyph.vue](../_shared/merge-consistency/MergeConsistencyGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs merge-consistency-deviation --example public.png
node evaluation/evaluate.mjs merge-consistency-deviation --reference target.png --index 0
~~~
