# cluster-scatter-columns

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cluster-scatter-columns` · **Anchor** `ed7d039a1adf-p007-9bc6b6c06f:1`

Cluster-Based Visual Abstraction for Multivariate Scatterplots, p. 7, Fig. 6, panel a

**Drawing source**  [ClusterScatterGlyph.vue](../../../dataset/glyphs/cluster-scatter/ClusterScatterGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "means": [
    0.5477,
    0.6222,
    0.6081,
    0.5413,
    0.6254,
    0.6436,
    0.5659,
    0.6906
  ],
  "deviations": [
    0.3097,
    0.1736,
    0.2236,
    0.118,
    0.1397,
    0.3018,
    0.344,
    0.191
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py cluster-scatter-columns --example public.png
python evaluation/evaluate.py cluster-scatter-columns --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/cluster-scatter-columns.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
