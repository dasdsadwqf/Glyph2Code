# airlens-spatial-node

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `airlens-spatial-node` · **Anchor** `35e05ee6dae7-p007-b17736054f:3`

AirLens: Multi-Level Visual Exploration of Air Quality Evolution in Urban Agglomerations, p. 7, Fig. 7, panel C

**Drawing source**  [AirLensGlyph.vue](../../../dataset/glyphs/air-lens/AirLensGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py airlens-spatial-node --example public.png
python evaluation/evaluate.py airlens-spatial-node --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/airlens-spatial-node.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
