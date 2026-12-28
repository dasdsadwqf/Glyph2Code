# tcp-cluster

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tcp-cluster` · **Anchor** `68983196075b-p006-5c550f2065:1`

Visual Analysis of Tumor Control Models for Prediction of Radiotherapy Response, p. 6, Fig. Figure 7

**Drawing source**  [TcpClusterGlyph.vue](../../../dataset/glyphs/tcp-cluster/TcpClusterGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "cohesionDisplay": 1.0,
  "leftLinkSeparation": 0.6153846153846152,
  "lowerLinkSeparation": 0.6153846153846152
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tcp-cluster --example public.png
python evaluation/evaluate.py tcp-cluster --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tcp-cluster.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
