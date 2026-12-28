# eevo-guidance

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/eevo-guidance/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `eevo-guidance` · **Catalog anchor** `8fd690ba8ab9-p004-f9bbf71196:1`

Visually Guided Network Reconstruction Using Multiple Embeddings, p. 4, Fig. 5

**Drawing source**  [EevoGuidanceGlyph.vue](EevoGuidanceGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "embedding": 0,
  "recommendation": "lower"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs eevo-guidance --example public.png
node evaluation/evaluate.mjs eevo-guidance --reference target.png --index 0
~~~
