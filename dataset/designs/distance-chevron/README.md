# distance-chevron

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/distance-chevron/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `distance-chevron` · **Reference source** `8a7e9a7a8982-p007-b0702ce436:16` · **Catalog anchor** `8a7e9a7a8982-p007-20ab143e02:1`

Visual Encoding of Dissimilarity Data via Topology-Preserving Map Deformation, p. 7, Fig. 8, panel d

**Drawing source**  [DistanceAdjustmentGlyph.vue](../_shared/distance-adjustment/DistanceAdjustmentGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "error": -0.86,
  "angle": 0
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs distance-chevron --example public.png
node evaluation/evaluate.mjs distance-chevron --reference target.png --index 0
~~~
