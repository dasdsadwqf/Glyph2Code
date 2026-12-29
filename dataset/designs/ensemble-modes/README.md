# ensemble-modes

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ensemble-modes/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `ensemble-modes` · **Catalog anchor** `d04ebbd13cb5-p002-2a903a32fc:1`

Comparative visual analysis of vector field ensembles, p. 2, Fig. 1

**Drawing source**  [EnsembleModesGlyph.vue](EnsembleModesGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "components": [
    {
      "meanDegrees": 105.96423666542414,
      "weight": 1.0,
      "circularStdDegrees": 13.969450681281083
    },
    {
      "meanDegrees": 45.086791123048556,
      "weight": 0.49938650667345796,
      "circularStdDegrees": 15.258278861496448
    }
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ensemble-modes --example public.png
node evaluation/evaluate.mjs ensemble-modes --reference target.png --index 0
~~~
