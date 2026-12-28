# meta-burger-block

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `meta-burger-block` · **Catalog anchor** `edf2b597bc53-p007-03e8efa425:45`

MetaGlyph: Automatic Generation of Metaphoric Glyph-based Visualization, p. 7, Fig. 5, panel Fig. 5(d) Gallery option 3, row 1 column 1

**Drawing source**  [MetaBurgerBlockFigure5Glyph.vue](../../glyphs/meta-burger-block-figure5/MetaBurgerBlockFigure5Glyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "totalFatG": 31,
  "sugarsG": 12,
  "greenLayers": 1,
  "brownLayers": 2,
  "ironDailyValuePercent": 28
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py meta-burger-block --example public.png
python evaluation/evaluate.py meta-burger-block --reference target.png --index 0
~~~
