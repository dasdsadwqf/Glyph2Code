# kindlmann-superquadric

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `kindlmann-superquadric` · **Anchor** `c0e595e30638-p004-b5566f6ccc:1`

Superquadric tensor glyphs, p. 4, Fig. 7, panel a

**Drawing source**  [KindlmannGlyph.vue](../../../dataset/glyphs/kindlmann/KindlmannGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "linear": 0.41,
  "planar": 0.13,
  "gamma": 1.6
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py kindlmann-superquadric --example public.png
python evaluation/evaluate.py kindlmann-superquadric --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/kindlmann-superquadric.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
