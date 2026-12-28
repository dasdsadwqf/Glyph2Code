# glyphboard-star

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/glyphboard-star/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `glyphboard-star` · **Catalog anchor** `31a51f3fa56f-p002-bee001784c:5`

Glyphboard: Visual Exploration of High-Dimensional Data Combining Glyphs with Dimensionality Reduction, p. 2, Fig. 2

**Drawing source**  [ScopedGlyphboard.vue](../_shared/glyphboard-flower/ScopedGlyphboard.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    null,
    0.7995579223157891,
    0.7692852958080986,
    0.9371037895488286,
    0
  ],
  "palette": "red"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs glyphboard-star --example public.png
node evaluation/evaluate.mjs glyphboard-star --reference target.png --index 0
~~~
