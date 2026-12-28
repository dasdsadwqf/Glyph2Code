# qvis-flower

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `qvis-flower` · **Catalog anchor** `1625d003ee36-p008-810825fb21:1`

QVis: Query-Based Visual Analysis of Multiscale Patterns in Spatiotemporal Ensembles, p. 8, Fig. 11, panel C1

**Drawing source**  [QvisFlowerGlyph.vue](QvisFlowerGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs qvis-flower --example public.png
node evaluation/evaluate.mjs qvis-flower --reference target.png --index 0
~~~
