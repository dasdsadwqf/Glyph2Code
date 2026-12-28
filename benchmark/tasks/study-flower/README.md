# study-flower

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `study-flower` · **Anchor** `e10904341608-p002-88d8c457b0:1`

Out of the Plane: Flower versus Star Glyphs to Support High-Dimensional Exploration in Two-Dimensional Embeddings, p. 2, Fig. 1

**Drawing source**  [FlowerStarGlyph.vue](../../../dataset/glyphs/flower-star/FlowerStarGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py study-flower --example public.png
python evaluation/evaluate.py study-flower --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/study-flower.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
