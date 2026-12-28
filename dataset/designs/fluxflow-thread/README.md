# fluxflow-thread

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/fluxflow-thread/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `fluxflow-thread` · **Catalog anchor** `dbffa22629da-p007-f82a7db986:1`

#FluxFlow: Visual Analysis of Anomalous Information Spreading on Social Media, p. 7, Fig. 6, panel a

**Drawing source**  [FluxFlowThreadGlyph.vue](FluxFlowThreadGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "radiusPx": 15.860000610351562,
  "start": -120.00610182153,
  "end": -59.99389817847001,
  "anomalyTone": "ochre",
  "sentimentColor": "#f9f6bd"
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs fluxflow-thread --example public.png
node evaluation/evaluate.mjs fluxflow-thread --reference target.png --index 0
~~~
