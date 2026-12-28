# finger-treemap

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/finger-treemap/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `finger-treemap` · **Catalog anchor** `50d1d9d2c766-p011-457493ba11:15`

Geometry-Driven Detection, Tracking and Visual Analysis of Viscous and Gravitational Fingers, p. 11, Fig. 10, panel 时间步 20

**Drawing source**  [FingerTreemapGlyph.vue](FingerTreemapGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs finger-treemap --example public.png
node evaluation/evaluate.mjs finger-treemap --reference target.png --index 0
~~~
