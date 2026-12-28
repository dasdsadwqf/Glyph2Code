# meta-burger-pastel

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `meta-burger-pastel` · **Reference source** `edf2b597bc53-p007-03e8efa425:4` · **Catalog anchor** `edf2b597bc53-p007-03e8efa425:1`

MetaGlyph: Automatic Generation of Metaphoric Glyph-based Visualization, p. 7, Fig. 5, panel b，主窗口第 1 行第 2 列

**Drawing source**  [MetaBurgerFigure5Glyph.vue](../../glyphs/meta-burger-figure5/MetaBurgerFigure5Glyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sugarsG": 12,
  "greenLayers": 1,
  "baconLayers": 2,
  "ironDailyValuePercent": 28
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py meta-burger-pastel --example public.png
python evaluation/evaluate.py meta-burger-pastel --reference target.png --index 0
~~~
