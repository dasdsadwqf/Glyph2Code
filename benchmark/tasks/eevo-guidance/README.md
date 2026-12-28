# eevo-guidance

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `eevo-guidance` · **Anchor** `8fd690ba8ab9-p004-f9bbf71196:1`

Visually Guided Network Reconstruction Using Multiple Embeddings, p. 4, Fig. 5

**Drawing source**  [EevoGuidanceGlyph.vue](../../../dataset/glyphs/eevo-guidance/EevoGuidanceGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "embedding": 0,
  "recommendation": "lower"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py eevo-guidance --example public.png
python evaluation/evaluate.py eevo-guidance --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/eevo-guidance.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
