# merge-consistency-quantiles

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/merge-consistency-quantiles/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `merge-consistency-quantiles` · **Catalog anchor** `bda1f706a44e-p007-e928c525d6:15`

A Structural Average of Labeled Merge Trees for Uncertainty Visualization, p. 7, Fig. 9, panel 右栏

**Drawing source**  [MergeConsistencyGlyph.vue](../_shared/merge-consistency/MergeConsistencyGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs merge-consistency-quantiles --example public.png
node evaluation/evaluate.mjs merge-consistency-quantiles --reference target.png --index 0
~~~
