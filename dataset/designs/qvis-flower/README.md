# qvis-flower

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/qvis-flower/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `qvis-flower` · **Catalog anchor** `1625d003ee36-p008-810825fb21:1`

QVis: Query-Based Visual Analysis of Multiscale Patterns in Spatiotemporal Ensembles, p. 8, Fig. 11, panel C1

**Drawing source**  [QvisFlowerGlyph.vue](QvisFlowerGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "matches": [
    [
      0.0,
      0.9711,
      0.0,
      0.0,
      0.0,
      0.0,
      0.0
    ],
    [
      0.0,
      0.8864,
      0.0,
      0.0,
      0.0,
      0.0,
      0.0
    ]
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs qvis-flower --example public.png
node evaluation/evaluate.mjs qvis-flower --reference target.png --index 0
~~~
