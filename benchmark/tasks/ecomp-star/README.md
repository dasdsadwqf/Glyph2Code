# ecomp-star

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `ecomp-star` · **Anchor** `5d3d2a4a7dea-p004-223400be3c:1`

Towards Easy Comparison of Local Businesses Using Online Reviews, p. 4, Fig. 2, panel a

**Drawing source**  [ECompSummaryReference.vue](../../../dataset/glyphs/ecomp-bars/ECompSummaryReference.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.6215807419297701,
    0.46970322372249573,
    0.7461965037561604,
    0.510428029733229,
    0.8151762669610598
  ],
  "meanTone": 4,
  "priceLevel": 2
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py ecomp-star --example public.png
python evaluation/evaluate.py ecomp-star --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/ecomp-star.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
