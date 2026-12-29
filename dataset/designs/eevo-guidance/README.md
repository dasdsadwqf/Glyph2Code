# eevo-guidance

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/eevo-guidance/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `eevo-guidance` · **Catalog anchor** `8fd690ba8ab9-p004-f9bbf71196:1`

Visually Guided Network Reconstruction Using Multiple Embeddings, p. 4, Fig. 5

**Drawing source**  [EevoGuidanceGlyph.vue](EevoGuidanceGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "embedding": 0,
  "recommendation": "lower"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs eevo-guidance --example public.png
node evaluation/evaluate.mjs eevo-guidance --reference target.png --index 0
~~~
