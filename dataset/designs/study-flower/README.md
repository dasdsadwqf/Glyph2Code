# study-flower

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/study-flower/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `study-flower` · **Catalog anchor** `e10904341608-p002-88d8c457b0:1`

Out of the Plane: Flower versus Star Glyphs to Support High-Dimensional Exploration in Two-Dimensional Embeddings, p. 2, Fig. 1

**Drawing source**  [FlowerStarGlyph.vue](../_shared/flower-star/FlowerStarGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs study-flower --example public.png
node evaluation/evaluate.mjs study-flower --reference target.png --index 0
~~~
