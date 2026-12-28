# glyphcreator-cancer

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `glyphcreator-cancer` · **Anchor** `e8415bb5f6a1-p006-d45808d003:2`

GlyphCreator: Towards Example-based Automatic Generation of Circular Glyphs, p. 6, Fig. 7, panel e

**Drawing source**  [GlyphCreatorCancer.vue](../../../dataset/glyphs/glyph-creator-cancer/GlyphCreatorCancer.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "cases": [
    16.8,
    4.1,
    8.4,
    3,
    2.9
  ],
  "risk": 13.7,
  "populationRatio": 0.83
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py glyphcreator-cancer --example public.png
python evaluation/evaluate.py glyphcreator-cancer --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/glyphcreator-cancer.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
