# fluxflow-thread

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `fluxflow-thread` · **Anchor** `dbffa22629da-p007-f82a7db986:1`

#FluxFlow: Visual Analysis of Anomalous Information Spreading on Social Media, p. 7, Fig. 6, panel a

**Drawing source**  [FluxFlowThreadGlyph.vue](../../../dataset/glyphs/flux-flow-thread/FluxFlowThreadGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "radiusPx": 15.860000610351562,
  "start": -120.00610182153,
  "end": -59.99389817847001,
  "anomalyTone": "ochre",
  "sentimentColor": "#f9f6bd"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py fluxflow-thread --example public.png
python evaluation/evaluate.py fluxflow-thread --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/fluxflow-thread.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
