# popi-radial

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `popi-radial` · **Anchor** `86bb935fcc81-p004-8d249c1382:2`

PoPI: Glyph Designs for Collaborative Filtering on Interactive Tabletops, p. 4, Fig. 3

**Drawing source**  [PopiGlyph.vue](../../../dataset/glyphs/popi/PopiGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "matched": [
    false,
    false,
    true,
    true,
    true
  ],
  "bearings": [
    -125.76322,
    -153.41285,
    155.35634,
    55.73841,
    -28.54615
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py popi-radial --example public.png
python evaluation/evaluate.py popi-radial --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/popi-radial.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
