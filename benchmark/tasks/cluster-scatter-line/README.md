# cluster-scatter-line

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cluster-scatter-line` · **Anchor** `ed7d039a1adf-p007-9bc6b6c06f:4`

Cluster-Based Visual Abstraction for Multivariate Scatterplots, p. 7, Fig. 6, panel d

**Drawing source**  [ClusterScatterGlyph.vue](../../../dataset/glyphs/cluster-scatter/ClusterScatterGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "departures": [
    0.0193,
    0.2454,
    0.0296,
    0.0375,
    -0.0778,
    -0.1494,
    0.0188,
    0.0514
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py cluster-scatter-line --example public.png
python evaluation/evaluate.py cluster-scatter-line --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/cluster-scatter-line.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
