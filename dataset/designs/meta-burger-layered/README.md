# meta-burger-layered

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/meta-burger-layered/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `meta-burger-layered` · **Reference source** `edf2b597bc53-p007-03e8efa425:32` · **Catalog anchor** `edf2b597bc53-p007-03e8efa425:2`

MetaGlyph: Automatic Generation of Metaphoric Glyph-based Visualization, p. 7, Fig. 5, panel Figure 5(d), gallery 2, row 1 column 2

**Drawing source**  [MetaBurgerLayeredFigure5Glyph.vue](MetaBurgerLayeredFigure5Glyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "totalFatG": 31,
  "sugarsG": 12,
  "redLayers": 2,
  "bottomLayers": 1,
  "ironDailyValuePercent": 28
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs meta-burger-layered --example public.png
node evaluation/evaluate.mjs meta-burger-layered --reference target.png --index 0
~~~
