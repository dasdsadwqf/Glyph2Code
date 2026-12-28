# study-flower

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/study-flower/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `study-flower` · **Catalog anchor** `e10904341608-p002-88d8c457b0:1`

Out of the Plane: Flower versus Star Glyphs to Support High-Dimensional Exploration in Two-Dimensional Embeddings, p. 2, Fig. 1

**Drawing source**  [FlowerStarGlyph.vue](../_shared/flower-star/FlowerStarGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.1,
    1,
    0.1
  ],
  "color": "#f48059"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs study-flower --example public.png
node evaluation/evaluate.mjs study-flower --reference target.png --index 0
~~~
