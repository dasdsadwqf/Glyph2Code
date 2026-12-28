# hifive-double-cone

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/hifive-double-cone/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `hifive-double-cone` · **Catalog anchor** `fc5b9a60abac-p001-10e97ffcc1:9`

HiFiVE: A Hilbert Space Embedding of Fiber Variability Estimates for Uncertainty Modeling and Visualization, p. 1, Fig. 1, panel c

**Drawing source**  [HiFiveGlyph.vue](../_shared/hi-five/HiFiveGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "axisAngle": 89.149,
  "axisLength": 30.205,
  "axisWidth": 6.461,
  "colors": [
    "#1414b6",
    "#1515b8"
  ],
  "knee": 0.5039,
  "lobes": [
    {
      "angle": -69.04,
      "length": 9.721,
      "halfWidth": 28.59
    },
    {
      "angle": 66.99,
      "length": 9.406,
      "halfWidth": 28.65
    }
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hifive-double-cone --example public.png
node evaluation/evaluate.mjs hifive-double-cone --reference target.png --index 0
~~~
