# eevo-guidance

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `eevo-guidance` · **Catalog anchor** `8fd690ba8ab9-p004-f9bbf71196:1`

Visually Guided Network Reconstruction Using Multiple Embeddings, p. 4, Fig. 5

**Drawing source**  [EevoGuidanceGlyph.vue](../../glyphs/eevo-guidance/EevoGuidanceGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "embedding": 0,
  "recommendation": "lower"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py eevo-guidance --example public.png
python evaluation/evaluate.py eevo-guidance --reference target.png --index 0
~~~
