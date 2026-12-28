# ecomp-pie

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ecomp-pie` · **Anchor** `5d3d2a4a7dea-p003-fab444f0dd:1`

Towards Easy Comparison of Local Businesses Using Online Reviews, p. 3, Fig. 1

**Drawing source**  [ECompSummaryReference.vue](../../../dataset/glyphs/ecomp-bars/ECompSummaryReference.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "ratings": [
    2,
    7,
    8,
    6,
    47
  ],
  "priceLevel": 1
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ecomp-pie --example public.png
python evaluation/evaluate.py ecomp-pie --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/ecomp-pie.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
