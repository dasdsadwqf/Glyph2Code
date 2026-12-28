# hifive-confidence

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hifive-confidence` · **Catalog anchor** `fc5b9a60abac-p001-10e97ffcc1:5`

HiFiVE: A Hilbert Space Embedding of Fiber Variability Estimates for Uncertainty Modeling and Visualization, p. 1, Fig. 1, panel b

**Drawing source**  [HiFiveGlyph.vue](../_shared/hi-five/HiFiveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hifive-confidence --example public.png
node evaluation/evaluate.mjs hifive-confidence --reference target.png --index 0
~~~
