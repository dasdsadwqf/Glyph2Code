# vismop-average

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/vismop-average/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `vismop-average` · **Catalog anchor** `86da901dba23-p006-45f3213078:1`

visMOP - A Visual Analytics Approach for Multi-omics Pathways, p. 6, Fig. 3

**Drawing source**  [VisMopGlyph.vue](../_shared/vis-mop/VisMopGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "averages": [
    0.202,
    -0.087,
    null
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs vismop-average --example public.png
node evaluation/evaluate.mjs vismop-average --reference target.png --index 0
~~~
