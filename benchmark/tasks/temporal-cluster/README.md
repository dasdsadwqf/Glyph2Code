# temporal-cluster

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `temporal-cluster` · **Anchor** `4e63c07579b3-p003-d1e2d67668:1`

Supporting the Visual Analysis of Dynamic Networks by Clustering associated Temporal Attributes, p. 3, Fig. 1, panel b

**Drawing source**  [TemporalClusterGlyph.vue](../../../dataset/glyphs/temporal-cluster/TemporalClusterGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "active": 0.98974,
  "values": [
    0.77143,
    0.77143,
    0.94286,
    0.97143,
    0.97143,
    0.97143,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.94286,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571,
    0.88571
  ],
  "count": 4,
  "highlight": null
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py temporal-cluster --example public.png
python evaluation/evaluate.py temporal-cluster --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/temporal-cluster.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
