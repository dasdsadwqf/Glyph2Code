# meta-burger-wave

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/meta-burger-wave/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `meta-burger-wave` · **Catalog anchor** `edf2b597bc53-p007-03e8efa425:59`

MetaGlyph: Automatic Generation of Metaphoric Glyph-based Visualization, p. 7, Fig. 5, panel Fig. 5(d) Gallery option 4, row 1 column 1

**Drawing source**  [MetaBurgerWaveFigure5Glyph.vue](MetaBurgerWaveFigure5Glyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "totalFatG": 31,
  "sugarsG": 12,
  "redLayers": 2,
  "yellowLayers": 1,
  "ironDailyValuePercent": 28
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs meta-burger-wave --example public.png
node evaluation/evaluate.mjs meta-burger-wave --reference target.png --index 0
~~~
