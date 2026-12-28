# qvis-flower

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `qvis-flower` · **Anchor** `1625d003ee36-p008-810825fb21:1`

QVis: Query-Based Visual Analysis of Multiscale Patterns in Spatiotemporal Ensembles, p. 8, Fig. 11, panel C1

**Drawing source**  [QvisFlowerGlyph.vue](../../../dataset/glyphs/qvis-flower/QvisFlowerGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py qvis-flower --example public.png
python evaluation/evaluate.py qvis-flower --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/qvis-flower.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
