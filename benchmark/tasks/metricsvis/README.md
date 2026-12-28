# metricsvis

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `metricsvis` · **Anchor** `1393b13125c9-p006-9bcaaa4d4c:2`

MetricsVis: A Visual Analytics System for Evaluating Employee Performance in Public Safety Agencies, p. 6, Fig. 7

**Drawing source**  [MetricsVisGlyph.vue](../../../dataset/glyphs/metrics-vis/MetricsVisGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "counts": [
    2553,
    138,
    70,
    19,
    8,
    21
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py metricsvis --example public.png
python evaluation/evaluate.py metricsvis --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/metricsvis.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
