# tender-flat-diagram

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tender-flat-diagram` · **Anchor** `e23865f571da-p004-1b5a13d5d6:1`

Glyph-Based Comparative Visualization for Diffusion Tensor Fields, p. 4, Fig. 3, panel a

**Drawing source**  [TenderDiagramGlyph.vue](../../../dataset/glyphs/tender-diagram/TenderDiagramGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "second": {
    "axes": [
      1.008008,
      0.317731
    ],
    "rotation": -73.316522,
    "exponent": 8.034479
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tender-flat-diagram --example public.png
python evaluation/evaluate.py tender-flat-diagram --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tender-flat-diagram.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
