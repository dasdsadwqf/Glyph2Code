# hifive-cylinder

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/hifive-cylinder/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `hifive-cylinder` · **Catalog anchor** `fc5b9a60abac-p006-9b6b9e8829:2`

HiFiVE: A Hilbert Space Embedding of Fiber Variability Estimates for Uncertainty Modeling and Visualization, p. 6, Fig. 5, panel b

**Drawing source**  [HiFiveGlyph.vue](../_shared/hi-five/HiFiveGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "axisAngle": -75.85,
  "axisLength": 22.928,
  "axisWidth": 0.605,
  "colors": [
    "#6b9e69",
    "#6ca16b"
  ],
  "lobes": [
    {
      "angle": 80.51,
      "length": 8.958,
      "halfWidth": 29.12
    },
    {
      "angle": -42.64,
      "length": 7.576,
      "halfWidth": 27.92
    }
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hifive-cylinder --example public.png
node evaluation/evaluate.mjs hifive-cylinder --reference target.png --index 0
~~~
