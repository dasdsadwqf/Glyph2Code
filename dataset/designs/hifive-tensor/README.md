# hifive-tensor

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/hifive-tensor/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `hifive-tensor` · **Catalog anchor** `fc5b9a60abac-p005-de589c37ed:1`

HiFiVE: A Hilbert Space Embedding of Fiber Variability Estimates for Uncertainty Modeling and Visualization, p. 5, Fig. 2, panel a

**Drawing source**  [HiFiveGlyph.vue](../_shared/hi-five/HiFiveGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "axisAngle": -78.805,
  "axisLength": 12.005,
  "axisWidth": 10.555,
  "colors": [
    "#9f97a0",
    "#9e969f"
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hifive-tensor --example public.png
node evaluation/evaluate.mjs hifive-tensor --reference target.png --index 0
~~~
