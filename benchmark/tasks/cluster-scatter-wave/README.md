# cluster-scatter-wave

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `cluster-scatter-wave` · **Anchor** `ed7d039a1adf-p007-9bc6b6c06f:5`

Cluster-Based Visual Abstraction for Multivariate Scatterplots, p. 7, Fig. 6, panel e

**Drawing source**  [ClusterScatterGlyph.vue](../../../dataset/glyphs/cluster-scatter/ClusterScatterGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "departures": [
    0.0,
    0.0048,
    0.0139,
    0.0331,
    0.0975,
    0.199,
    0.2517,
    0.1953,
    0.0902,
    0.0312,
    0.027,
    0.0372,
    0.0408,
    0.0174,
    -0.0292,
    -0.0769,
    -0.1129,
    -0.1426,
    -0.153,
    -0.0785,
    0.0091,
    0.0249,
    0.039,
    0.0516,
    0.0528
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py cluster-scatter-wave --example public.png
python evaluation/evaluate.py cluster-scatter-wave --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/cluster-scatter-wave.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
