# hifive-tensor

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hifive-tensor` · **Catalog anchor** `fc5b9a60abac-p005-de589c37ed:1`

HiFiVE: A Hilbert Space Embedding of Fiber Variability Estimates for Uncertainty Modeling and Visualization, p. 5, Fig. 2, panel a

**Drawing source**  [HiFiveGlyph.vue](../_shared/hi-five/HiFiveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hifive-tensor --example public.png
node evaluation/evaluate.mjs hifive-tensor --reference target.png --index 0
~~~
