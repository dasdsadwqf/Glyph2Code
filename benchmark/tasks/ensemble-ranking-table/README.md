# ensemble-ranking-table

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ensemble-ranking-table` · **Anchor** `e53f4a04ab2d-p007-aa591418e3:7`

EnsembleLens: Ensemble-based Visual Exploration of Anomaly Detection Algorithms with Multidimensional Data, p. 7, Fig. 6, panel b

**Drawing source**  [PublishedEnsembleTableGlyph.vue](../../../dataset/glyphs/published-ensemble-table/PublishedEnsembleTableGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "widths": [
    52,
    39,
    61,
    46
  ],
  "tones": [
    -0.6625,
    -0.5088,
    0.69,
    0.25
  ],
  "height": 24,
  "score": 0.91
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ensemble-ranking-table --example public.png
python evaluation/evaluate.py ensemble-ranking-table --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/ensemble-ranking-table.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
