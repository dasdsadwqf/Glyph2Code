# gucci-hex

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `gucci-hex` · **Anchor** `b58d4498e8ab-p007-e6b2992778:1`

<i>GUCCI</i> - Guided Cardiac Cohort Investigation of Blood Flow Data, p. 7, Fig. 8, panel Old HV · 第 1 行、第 1 列

**Drawing source**  [GucciPlaneGlyph.vue](../../../dataset/glyphs/gucci-plane/GucciPlaneGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.162,
    0.043,
    0.0,
    0.097,
    0.079,
    0.046
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py gucci-hex --example public.png
python evaluation/evaluate.py gucci-hex --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/gucci-hex.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
