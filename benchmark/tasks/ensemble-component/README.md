# ensemble-component

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ensemble-component` · **Anchor** `e53f4a04ab2d-p006-008c3483b7:1`

EnsembleLens: Ensemble-based Visual Exploration of Anomaly Detection Algorithms with Multidimensional Data, p. 6, Fig. 5

**Drawing source**  [EnsembleCorrelationGlyph.vue](../../../dataset/glyphs/ensemble-correlation/EnsembleCorrelationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "label": "C1",
  "weightTone": 0.05882
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ensemble-component --example public.png
python evaluation/evaluate.py ensemble-component --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/ensemble-component.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
