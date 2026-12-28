# tender-spatial-diagram

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tender-spatial-diagram` · **Anchor** `e23865f571da-p004-fd4497c4e5:1`

Glyph-Based Comparative Visualization for Diffusion Tensor Fields, p. 4, Fig. 2, panel a

**Drawing source**  [TenderDiagramGlyph.vue](../../../dataset/glyphs/tender-diagram/TenderDiagramGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "second": [
    1,
    0.655032,
    0.374347
  ],
  "secondView": [
    18.31987,
    10.753597,
    -43.759603
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tender-spatial-diagram --example public.png
python evaluation/evaluate.py tender-spatial-diagram --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tender-spatial-diagram.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
