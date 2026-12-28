# merge-consistency-deviation

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/merge-consistency-deviation/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `merge-consistency-deviation` · **Catalog anchor** `bda1f706a44e-p007-e928c525d6:8`

A Structural Average of Labeled Merge Trees for Uncertainty Visualization, p. 7, Fig. 9, panel 中栏

**Drawing source**  [MergeConsistencyGlyph.vue](../_shared/merge-consistency/MergeConsistencyGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs merge-consistency-deviation --example public.png
node evaluation/evaluate.mjs merge-consistency-deviation --reference target.png --index 0
~~~
