# hifive-double-cone

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hifive-double-cone` · **Catalog anchor** `fc5b9a60abac-p001-10e97ffcc1:9`

HiFiVE: A Hilbert Space Embedding of Fiber Variability Estimates for Uncertainty Modeling and Visualization, p. 1, Fig. 1, panel c

**Drawing source**  [HiFiveGlyph.vue](../_shared/hi-five/HiFiveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hifive-double-cone --example public.png
node evaluation/evaluate.mjs hifive-double-cone --reference target.png --index 0
~~~
