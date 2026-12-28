# ensemble-correlation

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/ensemble-correlation/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `ensemble-correlation` · **Catalog anchor** `e53f4a04ab2d-p006-008c3483b7:2`

EnsembleLens: Ensemble-based Visual Exploration of Anomaly Detection Algorithms with Multidimensional Data, p. 6, Fig. 5

**Drawing source**  [EnsembleCorrelationGlyph.vue](../_shared/ensemble-correlation/EnsembleCorrelationGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{"left":[1.053191489361702,0.5425531914893617,0.031914893617021274,1.053191489361702,0.5744680851063829,0.8617021276595744,0.44680851063829785,0.0,1.1489361702127658,1.053191489361702,-0.28723404255319146,0.8617021276595744,1.0851063829787233,0.7659574468085106,-0.1276595744680851,0.19148936170212766,-0.09574468085106383,0.9574468085106382,0.351063829787234,0.6702127659574467],"right":[1.0212765957446808,0.28723404255319146,1.3085106382978722,-0.031914893617021274,0.9574468085106382,0.5744680851063829,0.44680851063829785,0.0,0.9893617021276595,0.6063829787234042,0.1276595744680851,0.702127659574468,0.7659574468085106,0.09574468085106383,0.7659574468085106,0.3191489361702127,0.8297872340425532,0.8617021276595744,-0.5425531914893617,0.8297872340425532],"matches":[[1,18],[2,3],[7,7],[10,1],[14,10],[16,13]],"correlation":-0.08156028368794321}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs ensemble-correlation --example public.png
node evaluation/evaluate.mjs ensemble-correlation --reference target.png --index 0
~~~
