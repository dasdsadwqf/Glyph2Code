# finger-treemap

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/finger-treemap/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `finger-treemap` · **Catalog anchor** `50d1d9d2c766-p011-457493ba11:15`

Geometry-Driven Detection, Tracking and Visual Analysis of Viscous and Gravitational Fingers, p. 11, Fig. 10, panel time step 20

**Drawing source**  [FingerTreemapGlyph.vue](FingerTreemapGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "area": 2070.0,
  "aspect": 0.62609,
  "weights": [
    0.3391304,
    0.0811594,
    0.1623188,
    0.4173913
  ],
  "selectedLeaves": []
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs finger-treemap --example public.png
node evaluation/evaluate.mjs finger-treemap --reference target.png --index 0
~~~
