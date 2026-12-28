# qtons-distinct

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `qtons-distinct` · **Anchor** `30a8084c2f70-p002-53f172ab6e:11`

Quantitative Texton Sequences for Legible Bivariate Maps, p. 2, Fig. 1, panel b

**Drawing source**  [QtonsGlyph.vue](../../../dataset/glyphs/qtons/QtonsGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "value": -1.0
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py qtons-distinct --example public.png
python evaluation/evaluate.py qtons-distinct --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/qtons-distinct.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
