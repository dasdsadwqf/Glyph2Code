# kindlmann-cylinder

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `kindlmann-cylinder` · **Anchor** `c0e595e30638-p002-637370dc8a:1`

Superquadric tensor glyphs, p. 2, Fig. 3, panel 第 1 行第 1 列

**Drawing source**  [KindlmannGlyph.vue](../../../dataset/glyphs/kindlmann/KindlmannGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "linear": 0.0,
  "planar": 0.0
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py kindlmann-cylinder --example public.png
python evaluation/evaluate.py kindlmann-cylinder --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/kindlmann-cylinder.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
