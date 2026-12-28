# network-timeseries-node

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `network-timeseries-node` · **Anchor** `a6118dc12986-p002-9477c1ea8a:1`

Visualization of graphs with associated timeseries data, p. 4, Fig. 7, panel Graph, N1, 1 Hr

**Drawing source**  [PathVisStudyNodeGlyph.vue](../../../dataset/glyphs/path-vis-study-node/PathVisStudyNodeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "nodeIndex": 1,
  "sampleValue": 6.0
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py network-timeseries-node --example public.png
python evaluation/evaluate.py network-timeseries-node --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/network-timeseries-node.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
