# risk-kiviat

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `risk-kiviat` · **Anchor** `5b8f2d0d2f9d-p002-31b03a120e:1`

Precision Risk Analysis of Cancer Therapy with Interactive Nomograms and Survival Plots, p. 2, Fig. 1

**Drawing source**  [RiskKiviatGlyph.vue](../../../dataset/glyphs/risk-kiviat/RiskKiviatGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.75,
    1.0,
    0.21202,
    0.26263,
    1.0,
    0.50947,
    0.99369,
    0.26263
  ],
  "legendPosition": 0.56
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py risk-kiviat --example public.png
python evaluation/evaluate.py risk-kiviat --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/risk-kiviat.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
