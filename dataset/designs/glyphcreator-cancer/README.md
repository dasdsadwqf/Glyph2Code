# glyphcreator-cancer

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/glyphcreator-cancer/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `glyphcreator-cancer` · **Catalog anchor** `e8415bb5f6a1-p006-d45808d003:2`

GlyphCreator: Towards Example-based Automatic Generation of Circular Glyphs, p. 6, Fig. 7, panel e

**Drawing source**  [GlyphCreatorCancer.vue](GlyphCreatorCancer.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs glyphcreator-cancer --example public.png
node evaluation/evaluate.mjs glyphcreator-cancer --reference target.png --index 0
~~~
