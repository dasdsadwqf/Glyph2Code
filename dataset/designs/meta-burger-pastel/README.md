# meta-burger-pastel

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/meta-burger-pastel/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `meta-burger-pastel` · **Reference source** `edf2b597bc53-p007-03e8efa425:4` · **Catalog anchor** `edf2b597bc53-p007-03e8efa425:1`

MetaGlyph: Automatic Generation of Metaphoric Glyph-based Visualization, p. 7, Fig. 5, panel b, main view row 1, column 2

**Drawing source**  [MetaBurgerFigure5Glyph.vue](MetaBurgerFigure5Glyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "sugarsG": 12,
  "greenLayers": 1,
  "baconLayers": 2,
  "ironDailyValuePercent": 28
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs meta-burger-pastel --example public.png
node evaluation/evaluate.mjs meta-burger-pastel --reference target.png --index 0
~~~
