# tender-difference-dual

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tender-difference-dual` · **Anchor** `e23865f571da-p004-58b70ce4c2:43`

Glyph-Based Comparative Visualization for Diffusion Tensor Fields, p. 4, Fig. 4, panel c，第 1 行第 1 列

**Drawing source**  [TenderGlyph.vue](../../../dataset/glyphs/tender/TenderGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "first": [
    1,
    1.0,
    1.0
  ],
  "second": [
    1.0,
    0.994903,
    0.981011
  ],
  "firstScale": 1,
  "secondScale": 1.0599
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tender-difference-dual --example public.png
python evaluation/evaluate.py tender-difference-dual --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tender-difference-dual.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
