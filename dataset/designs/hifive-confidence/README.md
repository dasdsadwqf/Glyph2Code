# hifive-confidence

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/hifive-confidence/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `hifive-confidence` · **Catalog anchor** `fc5b9a60abac-p001-10e97ffcc1:5`

HiFiVE: A Hilbert Space Embedding of Fiber Variability Estimates for Uncertainty Modeling and Visualization, p. 1, Fig. 1, panel b

**Drawing source**  [HiFiveGlyph.vue](../_shared/hi-five/HiFiveGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "axisAngle": 89.163,
  "axisLength": 29.044,
  "axisWidth": 9.976,
  "colors": [
    "#1b1bc4",
    "#1313b2"
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hifive-confidence --example public.png
node evaluation/evaluate.mjs hifive-confidence --reference target.png --index 0
~~~
