# cluster-scatter-bars

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cluster-scatter-bars` · **Anchor** `ed7d039a1adf-p007-9bc6b6c06f:3`

Cluster-Based Visual Abstraction for Multivariate Scatterplots, p. 7, Fig. 6, panel c

**Drawing source**  [ClusterScatterGlyph.vue](../../../dataset/glyphs/cluster-scatter/ClusterScatterGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "departures": [
    0.0331,
    0.2517,
    0.0312,
    0.0408,
    -0.0769,
    -0.153,
    0.025,
    0.0528
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py cluster-scatter-bars --example public.png
python evaluation/evaluate.py cluster-scatter-bars --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/cluster-scatter-bars.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
