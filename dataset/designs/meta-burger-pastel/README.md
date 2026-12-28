# meta-burger-pastel

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/meta-burger-pastel/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `meta-burger-pastel` · **Reference source** `edf2b597bc53-p007-03e8efa425:4` · **Catalog anchor** `edf2b597bc53-p007-03e8efa425:1`

MetaGlyph: Automatic Generation of Metaphoric Glyph-based Visualization, p. 7, Fig. 5, panel b，主窗口第 1 行第 2 列

**Drawing source**  [MetaBurgerFigure5Glyph.vue](MetaBurgerFigure5Glyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sugarsG": 12,
  "greenLayers": 1,
  "baconLayers": 2,
  "ironDailyValuePercent": 28
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs meta-burger-pastel --example public.png
node evaluation/evaluate.mjs meta-burger-pastel --reference target.png --index 0
~~~
