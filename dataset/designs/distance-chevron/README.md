# distance-chevron

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/distance-chevron/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `distance-chevron` · **Reference source** `8a7e9a7a8982-p007-b0702ce436:16` · **Catalog anchor** `8a7e9a7a8982-p007-20ab143e02:1`

Visual Encoding of Dissimilarity Data via Topology-Preserving Map Deformation, p. 7, Fig. 8, panel d

**Drawing source**  [DistanceAdjustmentGlyph.vue](../_shared/distance-adjustment/DistanceAdjustmentGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "error": -0.86,
  "angle": 0
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs distance-chevron --example public.png
node evaluation/evaluate.mjs distance-chevron --reference target.png --index 0
~~~
