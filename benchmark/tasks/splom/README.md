# splom

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `splom` · **Anchor** `b8312769baca-p002-d9bdef0978:1`

Visualizing Multidimensional Data with Glyph SPLOMs, p. 2, Fig. 2

**Drawing source**  [SplomGlyph.vue](../../../dataset/glyphs/splom/SplomGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "classCode": "YX",
  "strength": 1.0,
  "palette": "legend"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py splom --example public.png
python evaluation/evaluate.py splom --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/splom.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
