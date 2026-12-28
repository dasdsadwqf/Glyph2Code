# global-lead-lag

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `global-lead-lag` · **Anchor** `43e04a84a5ee-p005-eb9b679aee:1`

How ideas flow across multiple social groups, p. 5, Fig. 5

**Drawing source**  [GlobalLeadLagGlyph.vue](../../../dataset/glyphs/global-lead-lag/GlobalLeadLagGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "barRatios": [
    0.45479182,
    0.16503554
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py global-lead-lag --example public.png
python evaluation/evaluate.py global-lead-lag --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/global-lead-lag.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
