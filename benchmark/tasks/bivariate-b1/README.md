# bivariate-b1

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `bivariate-b1` · **Anchor** `f808b556a873-p006-4729dadecb:26`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 6, Fig. 4, panel b1，第 1 行第 1 列

**Drawing source**  [BivariateGlyph.vue](../../../dataset/glyphs/bivariate/BivariateGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "d1": 0,
  "d2": 4
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py bivariate-b1 --example public.png
python evaluation/evaluate.py bivariate-b1 --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/bivariate-b1.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
