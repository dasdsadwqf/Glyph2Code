# relmap

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/relmap/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `relmap` · **Catalog anchor** `06a6674c219e-p006-6821b50ce1:1`

RelMap: Reliable Spatiotemporal Sensor Data Visualization via Imputative Spatial Interpolation, p. 6, Fig. 8

**Drawing source**  [RelMapGlyph.vue](RelMapGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "mean": 0.43647947,
  "lower": 0.38266821,
  "upper": 0.49575397,
  "width": 0.80334875
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs relmap --example public.png
node evaluation/evaluate.mjs relmap --reference target.png --index 0
~~~
