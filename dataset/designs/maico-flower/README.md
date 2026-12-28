# maico-flower

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/maico-flower/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `maico-flower` · **Reference source** `d29387e09875-p011-bbfec6f69a:216` · **Catalog anchor** `d29387e09875-p011-bbfec6f69a:1`

MAICO: A Visualization Design Study on AI-Assisted Music Composition, p. 11, Fig. 11

**Drawing source**  [FlowerGlyph.vue](FlowerGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "lengths": [
    4.5,
    6.25,
    13.25,
    7.0
  ],
  "model": "green",
  "background": "#fffdf5"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs maico-flower --example public.png
node evaluation/evaluate.mjs maico-flower --reference target.png --index 0
~~~
