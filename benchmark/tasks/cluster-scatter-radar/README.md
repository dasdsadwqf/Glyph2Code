# cluster-scatter-radar

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cluster-scatter-radar` · **Anchor** `ed7d039a1adf-p003-73769d4da9:1`

Cluster-Based Visual Abstraction for Multivariate Scatterplots, p. 3, Fig. 2, panel c，流程图数据抽象结果第 1 窗

**Drawing source**  [ClusterScatterGlyph.vue](../../../dataset/glyphs/cluster-scatter/ClusterScatterGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "means": [
    0.5248,
    0.3168,
    0.6464,
    0.5792,
    0.272,
    0.5984,
    0.3328,
    0.5152,
    0.656,
    0.4288,
    0.4864,
    0.4864,
    0.3008,
    0.3712
  ],
  "deviations": [
    0.0,
    0.1344,
    0.1248,
    0.2,
    0.0816,
    0.2128,
    0.2,
    0.1424,
    0.1792,
    0.2688,
    0.1488,
    0.1616,
    0.2,
    0.1888
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py cluster-scatter-radar --example public.png
python evaluation/evaluate.py cluster-scatter-radar --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/cluster-scatter-radar.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
