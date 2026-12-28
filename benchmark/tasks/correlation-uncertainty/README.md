# correlation-uncertainty

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `correlation-uncertainty` · **Anchor** `54e295e6dfb6-p006-3d11af7e30:1`

Visual Analytics for Correlation-Based Comparison of Time Series Ensembles, p. 6, Fig. 4, panel 下网格第 1 行、第 1 列

**Drawing source**  [CorrelationGlyph.vue](../../../dataset/glyphs/correlation/CorrelationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "correlation": 0.19803,
  "uncertainty": [
    0.1,
    0.18,
    0.18
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py correlation-uncertainty --example public.png
python evaluation/evaluate.py correlation-uncertainty --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/correlation-uncertainty.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
