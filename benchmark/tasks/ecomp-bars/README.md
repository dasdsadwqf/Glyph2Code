# ecomp-bars

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ecomp-bars` · **Anchor** `5d3d2a4a7dea-p004-223400be3c:2`

Towards Easy Comparison of Local Businesses Using Online Reviews, p. 4, Fig. 2, panel b

**Drawing source**  [ECompSummaryReference.vue](../../../dataset/glyphs/ecomp-bars/ECompSummaryReference.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.46263008514664156,
    0.3077893409019237,
    0.5064648375906654,
    0.3686534216335542,
    0.7360454115421003
  ],
  "meanPosition": 0.6991994876721102,
  "priceLevel": 2
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ecomp-bars --example public.png
python evaluation/evaluate.py ecomp-bars --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/ecomp-bars.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
