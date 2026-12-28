# meta-burger-wave

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `meta-burger-wave` · **Anchor** `edf2b597bc53-p007-03e8efa425:59`

MetaGlyph: Automatic Generation of Metaphoric Glyph-based Visualization, p. 7, Fig. 5, panel Fig. 5(d) Gallery option 4, row 1 column 1

**Drawing source**  [MetaBurgerWaveFigure5Glyph.vue](../../../dataset/glyphs/meta-burger-wave-figure5/MetaBurgerWaveFigure5Glyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "totalFatG": 31,
  "sugarsG": 12,
  "redLayers": 2,
  "yellowLayers": 1,
  "ironDailyValuePercent": 28
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py meta-burger-wave --example public.png
python evaluation/evaluate.py meta-burger-wave --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/meta-burger-wave.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
