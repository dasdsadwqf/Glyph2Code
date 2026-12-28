# merge-consistency-member

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/merge-consistency-member/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `merge-consistency-member` · **Catalog anchor** `bda1f706a44e-p007-e928c525d6:1`

A Structural Average of Labeled Merge Trees for Uncertainty Visualization, p. 7, Fig. 9

**Drawing source**  [MergeConsistencyGlyph.vue](../_shared/merge-consistency/MergeConsistencyGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.330019
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs merge-consistency-member --example public.png
node evaluation/evaluate.mjs merge-consistency-member --reference target.png --index 0
~~~
